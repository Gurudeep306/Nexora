"""Checks for dm/04-posets-lattices/01-posets-hasse: every order, diagram, bound, chain and count of the lesson, the PYQ keys
and the practice answers, recomputed."""
import itertools
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dmlib as D  # noqa: E402
import rellib as L  # noqa: E402
from orderlib import Poset, divides, divisors, refines, subsets  # noqa: E402

PR = D.practice(4)
where = lambda A, f: frozenset((a, b) for a in A for b in A if f(a, b))  # noqa: E731
po = lambda A, f: L.partial_order(where(A, f), A)  # noqa: E731
sq = list(itertools.product(range(4), repeat=2))

# ── What makes an order ──
assert po([2, 3, 6, 12, 24], lambda a, b: b % a == 0)
P96 = divides([2, 3, 6, 12, 24])
assert [(a, b) for a, b in itertools.combinations(P96.e, 2) if not P96.is_chain((a, b))] == [(2, 3)]
updown = lambda p, r: p[0] <= r[0] and p[1] >= r[1]  # noqa: E731
assert po(sq, updown) and not updown((1, 1), (2, 2)) and not updown((2, 2), (1, 1))
lt = where(range(5), lambda a, b: a < b)
assert L.irreflexive(lt, range(5)) and L.asymmetric(lt) and L.antisymmetric(lt) and L.transitive(lt) and not L.reflexive(lt, range(5))
D.assert_key("cse-1993-ii-a-8-5", "E")
strict = where(sq, lambda p, r: p[0] < r[0] and p[1] > r[1])
assert not L.reflexive(strict, sq) and not L.equivalence(strict, sq)
D.assert_key("cse-2006-cs-4", "A")


def digits(a, b):
    return (a, b) == (0, 0) or (a % 10 <= b % 10 and digits(a // 10, b // 10))


assert [digits(41, 153), digits(153, 160), digits(20, 121)] == [True, False, True]
assert [digits(101, 22), digits(22, 101), digits(145, 265), digits(0, 153)] == [False, False, True, True]
D.assert_key("it-2007-cs-23", "D")
assert po(range(0, 130), digits)
# Every reflexive and transitive relation on 3 elements gives a partial order on its classes, and "some" is "all".
for R in L.all_relations((1, 2, 3)):
    R = frozenset(R)
    if L.reflexive(R, (1, 2, 3)) and L.transitive(R):
        E = frozenset((a, b) for a, b in R if (b, a) in R)
        assert L.equivalence(E, (1, 2, 3))
        C = [frozenset(c) for c in L.classes(E, (1, 2, 3))]
        some = where(C, lambda x, y: any((a, b) in R for a in x for b in y))
        assert some == where(C, lambda x, y: all((a, b) in R for a in x for b in y)) and L.partial_order(some, C)

# ── Hasse diagrams ──
assert len(P96.covers()) == 4 and len(P96.pairs()) == 14 and (6, 24) not in P96.covers()
D.assert_key("cse-1996-a-2", "B")
cube = subsets("abc")
assert len(cube.pairs()) == 27 and len(cube.covers()) == 12
assert divisors(18).covers() == {(1, 2), (1, 3), (2, 6), (3, 6), (3, 9), (6, 18), (9, 18)}
assert divides([1, 4]).covers() == {(1, 4)}
a, b, c, d = ((1,), (2,), (3, 4)), ((1, 2), (3, 4)), ((1,), (2, 3, 4)), ((1, 2, 3, 4),)
assert Poset([a, b, c, d], refines).covers() == {(a, b), (a, c), (b, d), (c, d)}
P = {1: ("abc", "d"), 2: ("a", "b", "c", "d"), 3: ("abcd",), 4: ("ab", "cd")}
H98 = Poset(P, lambda i, j: refines(P[i], P[j]))
assert H98.covers() == {(2, 1), (2, 4), (1, 3), (4, 3)}
Q = {1: ("abcd",), 2: ("ab", "cd"), 3: ("abc", "d"), 4: ("a", "b", "c", "d")}
assert Poset(Q, lambda i, j: refines(Q[i], Q[j])).covers() == {(4, 2), (4, 3), (2, 1), (3, 1)}
D.assert_key("cse-2007-cs-26", "C")
assert all(len(subsets("abcde"[:n]).covers()) == n * 2 ** (n - 1) for n in range(1, 6)) and 5 * 2 ** 4 == 80
assert len(Poset("abcde", ["ac", "bc", "cd", "ce"]).pairs()) == 13
E8 = divides(range(1, 9))
assert not E8.is_chain((5, 6))

# ── Extreme elements ──
two = Poset("abcde", ["ac", "ad", "bc", "bd", "ce", "de"])
assert two.upper("ab") == ["c", "d", "e"] and two.lub("a", "b") is None
assert E8.upper((2, 3)) == [6] and E8.upper((2, 3, 5)) == []
T = divides([2, 3, 4, 6, 12])
assert T.minimal() == [2, 3] and T.maximal() == [12] and T.least() is None and T.greatest() == 12
pr = divides([d for d in range(2, 60) if 60 % d == 0])
assert pr.e == [2, 3, 4, 5, 6, 10, 12, 15, 20, 30] and pr.minimal() == [2, 3, 5] and pr.maximal() == [12, 20, 30]
big = divides(range(1, 400))
assert big.lub(8, 12, 20) == 120 and big.lower((8, 12, 20)) == [1, 2, 4] and big.glb(8, 12, 20) == 4
# All partial orders on 4 elements: the facts about minimal and least elements, and the 2003 statements.
orders4 = [Poset("wxyz", R) for k in range(7) for R in itertools.combinations([p + q for p in "wxyz" for q in "wxyz" if p < q], k)]
for S in orders4:
    assert S.minimal() and S.maximal()
    assert (S.least() is not None) == (len(S.minimal()) == 1) and (S.greatest() is not None) == (len(S.maximal()) == 1)


def possible(statement):
    """Is there an order on up to 5 elements, with minimal a, b and greatest c, and a predicate as in 2003, that makes it true?"""
    for extra in range(0, 3):
        el = "abc" + "xy"[:extra]
        cand = [p + q for p in el for q in el if p != q and q not in "ab" and p != "c"]
        for R in itertools.chain.from_iterable(itertools.combinations(cand, k) for k in range(len(cand) + 1)):
            try:
                S = Poset(el, R)
            except AssertionError:
                continue
            if sorted(S.minimal()) != ["a", "b"] or S.greatest() != "c":
                continue
            for vals in itertools.product([0, 1], repeat=len(el)):
                V = dict(zip(el, vals))
                if V["a"] and not V["b"] and all(V[y] or not V[x] for x, y in S.pairs()) and statement(S, V):
                    return True
    return False


st = {"A": lambda S, V: all(V[x] for x in S.e if x != "b"), "B": lambda S, V: not any(V[x] for x in S.e if x not in "ac"),
      "C": lambda S, V: not any(V[x] for x in S.e if S.le("b", x) and x != "c"), "D": lambda S, V: not any(V[x] for x in S.e if S.le("a", x) and S.le("b", x))}
D.assert_key("cse-2003-cs-31", [k for k, f in st.items() if not possible(f)])

# ── Chains and antichains ──
ten, twelve = divides(range(1, 11)), divides(range(1, 13))
assert (ten.height(), ten.width()) == (4, 5) and ten.is_antichain((4, 5, 6, 7, 9)) and ten.is_chain((1, 2, 4, 8))
assert (twelve.height(), twelve.width()) == (4, 6)
layers = [(1,), (2, 3, 5, 7, 11), (4, 6, 9, 10), (8, 12)]
assert all(map(twelve.is_antichain, layers)) and sorted(sum(layers, ())) == twelve.e and twelve.is_antichain((7, 8, 9, 10, 11, 12))
chains = [(1, 2, 4, 8), (3, 6, 12), (5, 10), (7,), (9,), (11,)]
assert all(map(twelve.is_chain, chains)) and sorted(sum(chains, ())) == twelve.e
for S in orders4:
    parts = [p for p in L.set_partitions(list(S.e))]
    assert min(len(p) for p in parts if all(map(S.is_antichain, p))) == S.height()
    assert min(len(p) for p in parts if all(map(S.is_chain, p))) == S.width()
D.must_contain(str(D.bank()["cse-1991-a-1-xiv"]["answer"]), "union")
assert 720 == 2 ** 4 * 3 ** 2 * 5 and divides([1, 2, 4, 8, 16, 48, 144, 720]).is_chain((1, 2, 4, 8, 16, 48, 144, 720))
assert all(subsets("abcd"[:n]).height() == n + 1 for n in range(4))
D.assert_key("it-2005-cs-32", "B")

# ── Lines ──
zig = Poset("1234", ["12", "32", "34"])
assert len(zig.lines()) == 5 and sum(p[0] == "1" for p in zig.lines()) == 2
D.assert_key("cse-2024-2-cs-24", 5)
for n in range(1, 6):
    m = [f"a{i}" for i in range(n)]
    assert len(Poset(["x", *m, "y"], [("x", i) for i in m] + [(i, "y") for i in m]).lines()) == math.factorial(n)
D.assert_key("cse-1997-a-41", "A")
two_chains = lambda p, r: Poset(range(p + r), [(i, i + 1) for i in range(p + r - 1) if i != p - 1])  # noqa: E731
assert all(len(two_chains(p, r).lines()) == math.comb(p + r, p) for p in range(1, 4) for r in range(1, 4))
assert len(Poset("abcd", ["ab", "cd"]).lines()) == 6 and len(Poset("rabcd", ["ra", "rb", "ac", "ad"]).lines()) == 8
assert len(divisors(12).lines()) == 5

# ── Practice ──
A = lambda i: PR[f"nx-dm-04-01-q{i:02d}"]  # noqa: E731
D.assert_nat(A(1), len(divisors(24).covers()))
Z = range(-4, 5)
rules = [lambda a, b: a * b > 0, lambda a, b: a == b or a + 1 < b, lambda a, b: a * a <= b * b, lambda a, b: a < b]
D.assert_mcq(A(2), "".join(l for l, f in zip("ABCD", rules) if po(Z, f)))
D.assert_nat(A(3), len(Poset("abcde", ["ab", "ac", "ad", "ae"]).lines()))
claims = [lambda S: bool(S.minimal()), lambda S: S.least() is not None, lambda S: not set(S.minimal()) & set(S.maximal()), lambda S: len(S.minimal()) != 1 or S.least() is not None]
D.assert_msq(A(4), [l for l, f in zip("ABCD", claims) if all(map(f, orders4))])
D.assert_nat(A(5), 9 + 1)
lex = where(sq, lambda p, r: p[0] < r[0] or (p[0] == r[0] and p[1] <= r[1]))
assert L.partial_order(lex, sq) and all((p, r) in lex or (r, p) in lex for p in sq for r in sq)
D.assert_mcq(A(6), "D")
D.assert_nat(A(7), len(Poset("abcxy", ["ab", "bc", "xy"]).lines()))
h = {}
for n in range(1, 21):
    h[n] = 1 + max([h[d] for d in range(1, n) if n % d == 0], default=0)
D.assert_mcq(A(8), next(l for l, t in D.opts(A(8)).items() if t == str(max(h.values()))))
H = divides(range(1, 101))
t = (4, 6, 10)
D.assert_msq(A(9), [l for l, ok in zip("ABCD", [H.least(t) == 2, len(H.upper(t)) == 1, H.glb(*t) == 2, len(H.minimal(t)) == 1]) if ok])
D.assert_nat(A(10), len(Poset("0abcd1", ["0a", "0b", "ac", "ad", "bc", "bd", "c1", "d1"]).pairs()))
print("l4_01 OK: orders, diagrams, bounds, chains, lines, 11 PYQ keys and 10 practice answers")
