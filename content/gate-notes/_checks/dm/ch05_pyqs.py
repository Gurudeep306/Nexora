"""Chapter 5: every past question, its key derived again, and what its shortcut says: where it works and where it fails. ch05_tricks.py imports this file."""
from fractions import Fraction
from itertools import product
from math import comb, factorial, log2, perm

from _bank import key, pick
from _examples05 import ALL_F, SMALL, funs, groups, halve_or_add, img, one, onto, pre, subsets, trip
from _tricks import proves

HALF = Fraction(1, 2)
MERGE = (0, 0)                                                                  # f(1) = f(2) = a


# ── Lesson 1 ────────────────────────────────────────────────────────────────

@proves("cse-2001-b-52-a")
def numbering_one_one():
    """Halving h + 1 gives b, the odd rest a; with (a + 1)·2^b two pairs meet at 1."""
    for a, b in product(range(100), range(12)):
        k, times = (2 * a + 1) * 2**b, 0
        while k % 2 == 0:
            k, times = k // 2, times + 1
        assert (times, k) == (b, 2 * a + 1)
    assert (1 + 1) * 2**0 - 1 == (0 + 1) * 2**1 - 1 == 1


@proves("cse-2001-b-52-b")
def numbering_onto():
    """Every n up to 2000 is reached; when N starts at 1 no even number is."""
    values = {(2 * a + 1) * 2**b - 1 for a in range(1001) for b in range(12)}
    assert set(range(2001)) <= values and (2 * 1 + 1) * 2**3 - 1 == 23
    assert all(((2 * a + 1) * 2**b - 1) % 2 for a in range(1, 50) for b in range(1, 10))


@proves("cse-1996-a-26")
def sum_and_difference():
    """(3, 1) → (4, 2) and only C brings it back; (0, 0) is brought back by B, C and D."""
    g = {"A": lambda x, y: (Fraction(1, x + y), Fraction(1, x - y)), "B": lambda x, y: (x - y, x + y),
         "C": lambda x, y: (HALF * (x + y), HALF * (x - y)), "D": lambda x, y: (2 * (x - y), 3 * (x + y))}
    assert [h(4, 2) for h in g.values()] == [(Fraction(1, 6), HALF), (2, 6), (3, 1), (4, 18)]
    pick("cse-1996-a-26", {l: h(4, 2) == (3, 1) for l, h in g.items()})
    assert all(g["C"](x + y, x - y) == (x, y) for x, y in product(range(-9, 10), repeat=2))
    assert all(g[l](0, 0) == (0, 0) for l in "BCD")


@proves("cse-2024-1-cs-22")
def pairs_and_union():
    """n² = |A ∪ B| with |A| = |B| = n and any overlap: n = 1, 2. For disjoint sets only 2."""
    good = {n for n in range(1, 50) for shared in range(n + 1) if n * n == 2 * n - shared}
    assert good == {1, 2} and [n for n in range(1, 50) if n * n == 2 * n] == [2]
    key("cse-2024-1-cs-22", "2 to 2")


@proves("cse-2021-2-cs-11")
def matrices():
    """Both sets have 3^(n²) members. With only n inputs, 3^n: A, B and D would hold."""
    def says(s1, s2):
        return {"A": s1 != s2, "B": s1 >= s2, "C": s1 == s2, "D": s1 > s2}
    for n in range(2, 6):
        got = says(3**(n * n), 3**(n * n))
        assert says(3**(n * n), 3**n) == {"A": True, "B": True, "C": False, "D": True}
    assert len(funs(4, 3)) == 3**4                                              # n = 2: a matrix is a row of four cells
    key("cse-2021-2-cs-11", "; ".join(l for l, ok in got.items() if ok))


@proves("cse-2016-1-cs-28")
def halve_or_five():
    """Two groups; with halving alone every odd number starts its own."""
    key("cse-2016-1-cs-28", groups(halve_or_add(5), 1000, 100))
    assert groups(lambda top: [(n, n // 2) for n in range(2, top + 1, 2)], 100, 100) == 50


@proves("cse-2014-3-cs-49")
def apply_twice():
    """On odd sizes some element stays, on even sizes not always; always onto. 2015 is odd."""
    for n in range(1, 7):
        F = [f for f in funs(n, n) if all(f[f[x]] == x for x in range(n))]
        p, q, r = all(f == tuple(range(n)) for f in F), all(any(f[x] == x for x in range(n)) for f in F), all(onto(f, n) for f in F)
        assert r and q == (n % 2 == 1) and p == (n == 1)
    assert len(range(2015)) % 2 == 1 and len(range(2014)) % 2 == 0
    p, q, r = False, True, True
    pick("cse-2014-3-cs-49", {"A": p and q and r, "B": q and r and not p, "C": p and q and not r, "D": r and not p and not q})


# ── Lesson 2 ────────────────────────────────────────────────────────────────

@proves("cse-2025-1-cs-7")
def nothing_for_the_first():
    """The first function of an onto trip with an onto last function: neither property follows; with |B| = |C| onto follows."""
    T = [(f, b, c) for f, g, b, c in SMALL if onto(g, c) and onto(trip(f, g), c)]
    must_onto, must_one = all(onto(f, b) for f, b, c in T), all(one(f) for f, b, c in T)
    pick("cse-2025-1-cs-7", {"A": must_onto, "B": must_one, "C": must_onto and must_one, "D": not must_onto and not must_one})
    g, f = {1: "p", 2: "p", 3: "q"}, {"p": "x", "q": "y", "r": "y"}
    assert {f[y] for y in g.values()} == {"x", "y"} and len(set(g.values())) < 3 and "r" not in g.values()
    assert all(onto(f, b) for f, b, c in T if b == c)


@proves("cse-2005-cs-43")
def last_is_onto():
    """h = f ∘ g with g first: f must be onto, g need not be."""
    T = [(g, f, b, c) for g, f, b, c in SMALL if onto(trip(g, f), c)]
    f_, g_ = all(onto(f, c) for g, f, b, c in T), all(onto(g, b) for g, f, b, c in T)
    pick("cse-2005-cs-43", {"A": f_ and g_, "B": f_ and not g_, "C": g_ and not f_, "D": not f_ and not g_})


@proves("it-2005-cs-31")
def g_goes_last():
    """h = g ∘ f: h onto gives g onto. g the identity on {x, y} and one input: h is not onto."""
    h = [(onto(trip(f, g), c), onto(f, b), onto(g, c)) for f, g, b, c in SMALL]
    pick("it-2005-cs-31", {"A": all(t for t, f, g in h if g), "B": all(f for t, f, g in h if t), "C": all(g for t, f, g in h if t), "D": all(f and g for t, f, g in h if t)})
    assert not onto(trip((0,), (0, 1)), 2)


def every(rule, back=False, only=lambda f: True):
    return all(rule(f, X, Y) for f, n in ALL_F if only(f) for X in subsets(n if back else len(f)) for Y in subsets(n if back else len(f)))


CUT = lambda f, X, Y: img(f, X & Y) == img(f, X) & img(f, Y)                    # noqa: E731


@proves("cse-2014-3-cs-2")
def image_laws():
    """A, B, C break on f(1) = f(2) = a; D always holds; B holds for one-one f."""
    rules = {"A": lambda f, X, Y: len(img(f, X | Y)) == len(img(f, X)) + len(img(f, Y)), "B": CUT,
             "C": lambda f, X, Y: len(img(f, X & Y)) == min(len(img(f, X)), len(img(f, Y)))}
    d = every(lambda f, X, Y: pre(f, X & Y) == pre(f, X) & pre(f, Y), back=True)
    pick("cse-2014-3-cs-2", {**{l: every(r) for l, r in rules.items()}, "D": d})
    assert not any(r(MERGE, {0}, {1}) for r in rules.values()) and every(CUT, only=one)


@proves("cse-2003-cs-37")
def back_and_there():
    """g(h(D)) ⊆ D for every one-one f, B, C and D break; C ⊆ h(g(C)) for all f, equal for one-one."""
    gh = lambda f, D: img(f, pre(f, D))                                         # noqa: E731
    pick("cse-2003-cs-37", {"A": every(lambda f, D, _: gh(f, D) <= D, True, one), "B": every(lambda f, D, _: gh(f, D) >= D, True, one),
                            "C": every(lambda f, D, _: not gh(f, D) & D, True, one), "D": every(lambda f, D, _: bool(gh(f, D) - D), True, one)})
    assert every(lambda f, C, _: C <= pre(f, img(f, C))) and every(lambda f, C, _: C == pre(f, img(f, C)), only=one)


@proves("cse-2001-a-28")
def union_and_cut():
    """S1 always, S2 not; for one-one f both."""
    s1, s2 = every(lambda f, X, Y: img(f, X | Y) == img(f, X) | img(f, Y)), every(CUT)
    pick("cse-2001-a-28", {"A": s1 and not s2, "B": s2 and not s1, "C": s1 and s2, "D": not s1 and not s2})
    assert not CUT(MERGE, {0}, {1}) and every(CUT, only=one)


# ── Lesson 3 ────────────────────────────────────────────────────────────────

@proves("cse-2002-b-51-b")
def from_a_to_a():
    """n^n functions, (n + 1)^n partial functions."""
    for n in range(1, 6):
        assert len(funs(n, n)) == n**n and sum(comb(n, k) * n**k for k in range(n + 1)) == (n + 1)**n
    key("cse-2002-b-51-b", "$n^n$")


@proves("cse-2002-b-51-c")
def relations_win():
    """2^(n²) = (2^n)^n > n^n for every n; the slip 2^(2n) ties at n = 4."""
    assert all(2**(n * n) == (2**n)**n > n**n and 2**n > n for n in range(1, 40)) and 2**(2 * 4) == 4**4 == 256
    key("cse-2002-b-51-c", "$N_r$")


@proves("cse-1998-a-8")
def one_target():
    """n = 1 leaves only n^m; m = n = 2 decides nothing."""
    g = {"A": lambda m, n: m + n, "B": lambda m, n: m**n, "C": lambda m, n: n**m, "D": lambda m, n: m * n}
    pick("cse-1998-a-8", {l: all(h(m, 1) == len(funs(m, 1)) for m in range(2, 6)) for l, h in g.items()})
    assert all(len(funs(m, n)) == g["C"](m, n) for m, n in product(range(1, 6), repeat=2)) and all(h(2, 2) == 4 for h in g.values())


@proves("cse-1996-a-3")
def ninety_seven():
    """97 = n^m only for m = 1; 64 has four ways."""
    ways = {(m, n) for m in range(1, 100) for n in range(1, 100) if n**m == 97}
    pick("cse-1996-a-3", {"A": ways == {(1, 97)}, "B": ways == {(97, 1)}, "C": ways == {(97, 97)}, "D": len(ways) != 1})
    assert len({(m, n) for m in range(1, 10) for n in range(1, 65) if n**m == 64}) == 4


SIZES = [(n, m) for m in range(1, 6) for n in range(1, m + 1)]


@proves("cse-1997-b-57-a")
def injections():
    """n inputs, m targets: m!/(m − n)!."""
    assert all(sum(map(one, funs(n, m))) == factorial(m) // factorial(m - n) for n, m in SIZES)
    key("cse-1997-b-57-a", r"$\frac{m!}{(m-n)!}$")


@proves("cse-1997-b-57-b")
def hits_one():
    """n (m − 1)!/(m − n)!, the share n/m of all; for any function m^n − (m − 1)^n."""
    for n, m in SIZES:
        hit = sum(one(f) and 0 in f for f in funs(n, m))
        assert hit == n * factorial(m - 1) // factorial(m - n) == Fraction(n, m) * perm(m, n)
        assert sum(0 in f for f in funs(n, m)) == m**n - (m - 1)**n
    key("cse-1997-b-57-b", r"$n\cdot\frac{(m-1)!}{(m-n)!}$")


@proves("cse-1997-b-57-c")
def rising():
    """C(m, n) rising, C(m + n − 1, n) never falling."""
    for n, m in SIZES:
        assert sum(all(a < b for a, b in zip(f, f[1:])) for f in funs(n, m)) == comb(m, n) == perm(m, n) // factorial(n)
        assert sum(all(a <= b for a, b in zip(f, f[1:])) for f in funs(n, m)) == comb(m + n - 1, n)
    key("cse-1997-b-57-c", r"$\binom{m}{n}$")


@proves("cse-1993-ii-a-8-6")
def which_symbol():
    """m < n: nPm. At m = 1 nCm agrees, at m = 2 it is half."""
    g = {"A": lambda m, n: m**n, "B": lambda m, n: perm(n, m), "C": lambda m, n: comb(m, n), "D": lambda m, n: comb(n, m), "E": lambda m, n: perm(m, n)}
    small = [(m, n) for n in range(1, 6) for m in range(1, n)]
    pick("cse-1993-ii-a-8-6", {l: all(h(m, n) == sum(map(one, funs(m, n))) for m, n in small) for l, h in g.items()})
    assert all(comb(n, 1) == perm(n, 1) == n and 2 * comb(n, 2) == perm(n, 2) and comb(1, n) == perm(1, n) == 0 for n in range(2, 9))


@proves("cse-2012-cs-37")
def onto_two():
    """2^n − 2; onto three is 3^n − 3·2^n + 3, less than 3^n − 3."""
    g = {"A": lambda n: 2**n, "B": lambda n: 2**n - 1, "C": lambda n: 2**n - 2, "D": lambda n: 2 * (2**n - 2)}
    pick("cse-2012-cs-37", {l: all(h(n) == sum(onto(f, 2) for f in funs(n, 2)) for n in range(2, 9)) for l, h in g.items()})
    assert all(sum(onto(f, 3) for f in funs(n, 3)) == 3**n - 3 * 2**n + 3 < 3**n - 3 for n in range(2, 8))


@proves("cse-2014-1-cs-50")
def two_logarithms():
    """log2 log2 N = 2^4; with four targets the answer would be 17."""
    S = 2**(2**4)
    assert S == 2**len(funs(4, 2)) and log2(S) == 16 and log2(2 * S) == 17
    key("cse-2014-1-cs-50", int(log2(S)))


@proves("cse-2006-cs-2")
def into_subsets():
    """(2^(xy))^z = 2^(xyz); at z = 1 option B agrees too, A and C give 1."""
    g = {"A": lambda x, y, z: z**2**(x * y), "B": lambda x, y, z: z * 2**(x * y), "C": lambda x, y, z: z**2**(x + y), "D": lambda x, y, z: 2**(x * y * z)}
    small = [t for t in product((1, 2, 3), repeat=3) if t[0] * t[1] * t[2] <= 12]
    pick("cse-2006-cs-2", {l: all(h(x, y, z) == len(funs(z, 2**(x * y))) for x, y, z in small) for l, h in g.items()})
    assert g["A"](2, 2, 1) == g["C"](2, 2, 1) == 1 and g["B"](2, 2, 1) == g["D"](2, 2, 1) == 16


if __name__ == "__main__":
    print("chapter 5: 24 past questions derived again")
