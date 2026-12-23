"""Chapter 3: every past question, its key derived again, and what its shortcut says: where it works and where it fails. ch03_tricks.py imports this file."""
from itertools import combinations, product
from math import gcd, lcm

from _bank import key, options, pick
from _lib03 import E, fs, law, pairs_with, powerset
from _tricks import proves


# ── Lesson 1 ────────────────────────────────────────────────────────────────

@proves("cse-2015-1-cs-16")
def four_statements():
    """I, II and III hold for A = {5, {6}, {7}}; {{6}} ⊆ 2^A fails because 6 is not in A."""
    A = fs(5, fs(6), fs(7))
    P = powerset(A)
    true = [E in P, E <= P, fs(5, fs(6)) in P, fs(5, fs(6)) <= P]
    assert true == [True, True, True, False] and 5 not in P and not fs(fs(6)) <= P
    pick("cse-2015-1-cs-16", {"A": true == [1, 0, 1, 0], "B": true == [0, 1, 1, 0], "C": true == [1, 1, 1, 0], "D": true == [1, 1, 0, 1]})


@proves("cse-2000-a-2-6")
def powersets_of_powersets():
    """With S = {1} only B survives; with S = {∅} even B fails."""
    def test(S):
        P = powerset(S)
        return {"A": powerset(P) == P, "B": P & powerset(P) == fs(E), "C": P & S == P, "D": S not in P}
    pick("cse-2000-a-2-6", test(fs(1)))
    S = fs(E)
    assert not test(S)["B"] and powerset(S) & powerset(powerset(S)) == fs(E, fs(E))


@proves("cse-1995-a-20")
def three_elements():
    """S = {{∅}, 1, {2, 3}} has 3 elements and 8 subsets; {1, {2}, {2}} has 4 subsets."""
    n = len(powerset(fs(fs(E), 1, fs(2, 3))))
    pick("cse-1995-a-20", {"A": n == 2, "B": n == 4, "C": n == 8, "D": n not in (2, 4, 8)})
    assert len(powerset(fs(1, fs(2), fs(2)))) == 4


@proves("cse-2015-2-cs-18")
def eleven_numbers():
    """0 to 10 are 11 numbers: 2048. 1 to 10 would give 1024."""
    key("cse-2015-2-cs-18", len(powerset(range(11))))
    assert len(powerset(range(1, 11))) == 1024


@proves("cse-2001-b-51-a")
def power_of_intersection():
    """P(A ∩ B) = P(A) ∩ P(B) for all A, B ⊆ {1, 2, 3}; with ∪ the set {1, 2} is on one side only."""
    P = powerset(range(1, 4))
    assert all(powerset(A & B) == powerset(A) & powerset(B) for A in P for B in P)
    assert fs(1, 2) in powerset(fs(1) | fs(2)) and fs(1, 2) not in powerset(fs(1)) | powerset(fs(2))


@proves("cse-1993-ii-a-8-4")
def subsets_of_pairs():
    """|P(A × A)| = 2^(n²); n = 1 kills A but not C and D (2 against 4), and at n = 2 the first three are all 16."""
    size = {n: len(powerset(list(product(range(n), repeat=2)))) for n in (1, 2, 3)}
    f = {"A": lambda n: 2**2**n, "B": lambda n: 2**n**2, "C": lambda n: (2**n)**2, "D": lambda n: (2**2)**n}
    pick("cse-1993-ii-a-8-4", {**{l: all(g(n) == size[n] for n in size) for l, g in f.items()}, "E": False})
    assert size[1] == 2 and f["A"](1) == 4 and f["A"](2) == f["B"](2) == f["C"](2) == 16


@proves("cse-2021-2-cs-50")
def one_inside_the_other():
    """3^n pairs with A ⊆ B, listed for n ≤ 5; for n = 10 counted by the size of B. Without A = B: 58025."""
    from math import comb
    assert all(pairs_with(n, lambda A, B: A <= B) == 3**n for n in range(6))
    n10 = sum(comb(10, b) * 2**b for b in range(11))
    assert n10 == 3**10 == 59049 and 3**10 - 2**10 == 58025
    key("cse-2021-2-cs-50", "59049 to 59049")


# ── Lesson 2 ────────────────────────────────────────────────────────────────

def same(f, g):
    return law(lambda U, A, B, C: f(U, A, B, C) == g(U, A, B, C))


@proves("cse-2008-cs-2")
def everything():
    """The expression is U; without the second part it is option B."""
    f = lambda U, P, Q, R: (P & Q & R) | ((U - P) & Q & R) | (U - Q) | (U - R)   # noqa: E731
    g = {"A": lambda U, P, Q, R: (U - Q) | (U - R), "B": lambda U, P, Q, R: P | (U - Q) | (U - R), "C": lambda U, P, Q, R: (U - P) | (U - Q) | (U - R), "D": lambda U, P, Q, R: U}
    pick("cse-2008-cs-2", {l: same(f, h) for l, h in g.items()})
    assert same(lambda U, P, Q, R: (P & Q & R) | (U - Q) | (U - R), g["B"])


@proves("cse-1996-a-1")
def two_differences():
    """The union; B = ∅ leaves only option A, but does not tell A ∪ B from A − B."""
    f = lambda U, A, B, C: (A - B) | (B - A) | (A & B)                          # noqa: E731
    g = {"A": lambda U, A, B, C: A | B, "B": lambda U, A, B, C: (U - A) | (U - B), "C": lambda U, A, B, C: A & B, "D": lambda U, A, B, C: (U - A) & (U - B)}
    pick("cse-1996-a-1", {l: same(f, h) for l, h in g.items()})
    U, A = fs(1, 2), fs(1)
    assert [h(U, A, E, E) for h in g.values()] == [A, U, E, U - A] and A | E == A - E


@proves("cse-2006-cs-22")
def e_f_g():
    """X = Y = E ∩ F outside G; (A ∪ B) − C is no single list of in and not in."""
    X = lambda U, E_, F, G: (E_ & F) - (F & G)                                  # noqa: E731
    Y = lambda U, E_, F, G: (E_ - (E_ & G)) - (E_ - F)                          # noqa: E731
    eq = same(X, Y)
    pick("cse-2006-cs-22", {"A": False, "B": False, "C": eq, "D": not eq})
    assert same(X, lambda U, E_, F, G: E_ & F & (U - G))


@proves("cse-2005-cs-8")
def early_or_late():
    """(A − B) − C = (A − C) − (B − C); A − (B − C) is not A − B."""
    eq = same(lambda U, A, B, C: (A - B) - C, lambda U, A, B, C: (A - C) - (B - C))
    pick("cse-2005-cs-8", {"A": eq, "B": False, "C": False, "D": not eq})
    assert not same(lambda U, A, B, C: A - (B - C), lambda U, A, B, C: A - B)


@proves("cse-2006-cs-50")
def bit_loop():
    """With ^ as AND and V as OR the loop gives 1 for different bits; with ^ as XOR it would give 1 for equal bits."""
    z = {(x, y): (x & (1 - y)) | ((1 - x) & y) for x, y in product((0, 1), repeat=2)}
    pick("cse-2006-cs-50", {"A": all(v == (x | y) for (x, y), v in z.items()), "B": all(v == (x & y) for (x, y), v in z.items()),
                            "C": all(v == 0 for v in z.values()), "D": all(v == (x != y) for (x, y), v in z.items())})
    assert all(((x ^ (1 - y)) | ((1 - x) ^ y)) == (x == y) for x, y in z)


@proves("it-2006-cs-23")
def which_spreads():
    """Δ over ∪ as printed fails (P = ∅ shows it), ∩ over Δ holds; ∪ over Δ passes P = ∅ and fails for P = U."""
    one = law(lambda U, P, Q, R: P ^ (Q | R) == (P ^ Q) & (P ^ R))
    two = law(lambda U, P, Q, R: P & (Q ^ R) == (P & Q) ^ (P & R))
    pick("it-2006-cs-23", {"A": one and not two, "B": two and not one, "C": not one and not two, "D": one and two})
    assert not law(lambda U, P, Q, R: E ^ (Q | R) == (E ^ Q) & (E ^ R))
    assert law(lambda U, P, Q, R: E | (Q ^ R) == (E | Q) ^ (E | R)) and not law(lambda U, P, Q, R: U | (Q ^ R) == (U | Q) ^ (U | R))


@proves("cse-2015-3-cs-23")
def four_claims():
    """Read as printed, over all 64 subsets; and ∃X |X| = |X'| holds with size 3."""
    S = fs(*range(1, 7))
    P = powerset(S)
    pick("cse-2015-3-cs-23", {"A": all(len(X) == len(S - X) for X in P), "B": any(len(X) == len(Y) == 5 and not X & Y for X in P for Y in P),
                              "C": all(len(X) == 2 and len(Y) == 3 and not X - Y for X in P for Y in P), "D": all(X - Y == (S - Y) - (S - X) for X in P for Y in P)})
    assert min(len(X & Y) for X in P for Y in P if len(X) == len(Y) == 5) == 4 and any(len(X) == len(S - X) for X in P)


# ── Lesson 3 ────────────────────────────────────────────────────────────────

@proves("cse-2001-b-51-b")
def sum_of_sums():
    """The law, and both sides growing by m + n + 1 in the step on n."""
    s = lambda n: n * (n + 1) // 2                                              # noqa: E731
    assert all(s(n) == sum(range(n + 1)) for n in range(100))
    for m, n in product(range(40), repeat=2):
        assert s(m + n) == s(m) + s(n) + m * n
        assert s(m + n + 1) - s(m + n) == m + n + 1 == (s(n + 1) + m * (n + 1)) - (s(n) + m * n)


@proves("cse-1998-b-62-a")
def polygon():
    """Pairs of corners that are not neighbours: n(n − 3)/2, growing by n − 1. n − 2 would give a square 1 diagonal."""
    d = lambda n: sum((j - i) % n not in (1, n - 1) for i, j in combinations(range(n), 2))   # noqa: E731
    assert all(d(n) == n * (n - 3) // 2 and d(n + 1) == d(n) + n - 1 for n in range(3, 30))
    assert d(3) == 0 and d(4) == 2 and d(3) + 3 - 2 == 1


@proves("cse-1995-b-71")
def power_and_square():
    """The step needs n² ≥ 2n + 1, true from 3 on; the claim is false at 2, 3, 4 and true from 5 on."""
    assert [n for n in range(200) if n * n < 2 * n + 1] == [0, 1, 2]
    assert [n for n in range(200) if not 2**n > n * n] == [2, 3, 4]


@proves("cse-2001-a-27")
def two_examples():
    """Evens against odds share nothing, and √2 − √2 = 0 (numbers p + q√2 as pairs)."""
    assert not set(range(0, 500, 2)) & set(range(1, 500, 2))
    s1, s2 = True, (0 + 0, 1 - 1) == (0, 0)
    pick("cse-2001-a-27", {"A": s1 and not s2, "B": s2 and not s1, "C": s1 and s2, "D": not s1 and not s2})
    assert (0 + 0, 1 + 1) == (0, 2)


@proves("cse-1991-b-15-a")
def product_of_both():
    """min + max is the sum of two exponents; for 2, 4, 8 it is 16 against 64."""
    assert all(min(x, y) + max(x, y) == x + y for x in range(20) for y in range(20))
    assert all(gcd(a, b) * lcm(a, b) == a * b for a in range(1, 100) for b in range(1, 100))
    assert gcd(2, 4, 8) * lcm(2, 4, 8) == 16 and 2 * 4 * 8 == 64


# ── Lesson 4 ────────────────────────────────────────────────────────────────

@proves("cse-2018-cs-27")
def look_at_the_domain():
    """P, Q and S are fixed by finitely many numbers (a fraction, two values, a finite set by its powers of 2); R holds every 0/1 row."""
    countable = {"P": True, "Q": True, "R": False, "S": True}
    codes = {sum(2**x for x in s) for s in powerset(range(9))}
    assert codes == set(range(512))
    for l, t in options("cse-2018-cs-27").items():
        named = {c for c in "PQRS" if c in t.replace("only", "")}
        assert (named == {c for c, ok in countable.items() if ok}) == (l == "D"), (l, t)
    key("cse-2018-cs-27", "D")


@proves("cse-1994-a-3-9")
def part_of_a_list():
    """Crossing out members of a list leaves a list: the k-th kept one is reached."""
    kept = [n for n in range(1000) if n % 7 in (1, 4)]
    assert sorted(set(kept)) == kept
    key("cse-1994-a-3-9", "True")


@proves("cse-1993-ii-a-8-3")
def infinite_union():
    """Sets as (is infinite) flags: a finite union of finite sets is finite. All infinite, and one infinite with the rest finite, are both possible."""
    possible = [c for c in product((True, False), repeat=3) if any(c)]
    pick("cse-1993-ii-a-8-3", {"A": all(not all(c) for c in possible), "B": all(c.count(False) <= 1 for c in possible),
                               "C": all(any(c) for c in possible), "D": all(c.count(True) <= 1 for c in possible), "E": False})


if __name__ == "__main__":
    print("chapter 3: 22 past questions derived again")
