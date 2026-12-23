"""Chapter 9: every past question of the chapter, its key derived again, and the trick on its page with the case where it fails."""
import os
import sys
from fractions import Fraction as F
from itertools import permutations, product
from math import comb

sys.path.insert(0, os.path.dirname(__file__))
from _bank import key, options, pick
from _lib09 import harmonic, nobody, onto, phi, signed, struck, word
from _tricks import proves


@proves("it-2004-it-2", "cse-1998-a-39")
def three_groups():
    """275 - 115 + 15 = 175, so 25; and T = 28 - 55 + 33 = 6. If z people speak none, T would be 6 - z."""
    pick("it-2004-it-2", {l: int(t) == 200 - (125 + 85 + 65 - 50 - 35 - 30 + 15) for l, t in options("it-2004-it-2").items()})
    pick("cse-1998-a-39", {l: int(t) == 28 - (18 + 15 + 22) + (9 + 11 + 13) for l, t in options("cse-1998-a-39").items()})
    for z in range(5):
        t = 6 - z
        eh, hk, ke = 9 - t, 11 - t, 13 - t
        only = [18 - eh - ke - t, 15 - eh - hk - t, 22 - hk - ke - t]
        assert sum(only) + eh + hk + ke + t == 28 - z


@proves("cse-1993-ii-b-17")
def dishes():
    """All ways to fill the regions: at least two dishes is 5, 6, 7, 8, 9 or 10, and never do all 21 eat something."""
    seen, eat = set(), set()
    for ve, vf, fe in product(range(8), repeat=3):
        v, f, e = 9 - 5 - ve - vf, 10 - 5 - vf - fe, 7 - 5 - ve - fe
        if min(v, f, e) >= 0:
            seen.add(5 + ve + vf + fe)
            eat.add(5 + ve + vf + fe + v + f + e)
            assert (v + f + e) + 2 * (ve + vf + fe) == 11
    assert seen == set(range(5, 11)) and max(eat) == 16 < 21


@proves("cse-2017-1-cs-47", "it-2006-cs-24", "cse-1995-b-73-b")
def multiples():
    """271, 33 and 192, by formula and by looking at every number; blocks of 30 hold 8 free numbers, and rounding can fail."""
    key("cse-2017-1-cs-47", signed(500, [3, 5, 7]))
    assert signed(500, [3, 5, 7]) == struck(500, [3, 5, 7]) == 166 + 100 + 71 - 33 - 14 - 23 + 4
    assert struck(100, [4, 6]) == 25 + 16 - 8 != 25 + 16 - 100 // 24
    free = lambda n: n - struck(n, [2, 3, 5])
    pick("it-2006-cs-24", {l: int(t) == free(123) for l, t in options("it-2006-cs-24").items()})
    assert free(30) == 8 and free(120) == 32 and free(123) == 33
    key("cse-1995-b-73-b", free(720))
    assert free(720) == 24 * 8 and free(6) == 1 != round(6 * 8 / 30) and free(100) == 26 != 3 * 8


@proves("it-2005-cs-34")
def p_square_q():
    """p(p - 1)(q - 1) for all small primes; p = 2, q = 3 leaves A and D; for p = q the formula changes."""
    forms = {"A": lambda p, q: p * (q - 1), "B": lambda p, q: p * q, "C": lambda p, q: (p * p - 1) * (q - 1), "D": lambda p, q: p * (p - 1) * (q - 1)}
    cases = [(p, q) for p in (2, 3, 5) for q in (2, 3, 5, 7) if p != q]
    pick("it-2005-cs-34", {l: all(f(p, q) == phi(p * p * q) for p, q in cases) for l, f in forms.items()})
    assert [l for l, f in forms.items() if f(2, 3) == phi(12)] == ["A", "D"]
    assert [l for l, f in forms.items() if f(3, 5) == phi(45) == 24] == ["D"]
    assert phi(27) == 18 != 3 * 2 * 2


@proves("cse-2015-2-cs-40")
def onto_three():
    """C(4,2) * 3! = 36; from 5 elements the same idea with one pair gives too few."""
    key("cse-2015-2-cs-40", comb(4, 2) * 6)
    assert onto(4, 3) == 36 and onto(5, 3) == 150 != comb(5, 2) * 6


@proves("cse-2020-cs-42")
def lilac():
    """12: three choices for the two L's, four fillings after each; for LEVEL the fillings differ."""
    key("cse-2020-cs-42", word("LILAC"))
    after = {}
    for p in set(permutations("LILAC")):
        if all(a != b for a, b in zip(p, "LILAC")):
            k = tuple(i for i in range(5) if p[i] == "L")
            after[k] = after.get(k, 0) + 1
    assert sorted(after.values()) == [4, 4, 4]
    level = {}
    for p in set(permutations("LEVEL")):
        if all(a != b for a, b in zip(p, "LEVEL")):
            k = tuple(i for i in range(5) if p[i] == "L")
            level[k] = level.get(k, 0) + 1
    assert sorted(level.values()) == [1, 1, 2]


@proves("it-2004-it-35")
def five_balls():
    """D(5) = 44, step by step 1, 0, 1, 2, 9, 44; with only some balls barred the number is larger."""
    d = [1, 0]
    for n in range(2, 6):
        d.append((n - 1) * (d[-1] + d[-2]))
    assert d == [nobody(n) for n in range(6)]
    pick("it-2004-it-35", {l: int(t) == d[5] for l, t in options("it-2004-it-35").items()})
    assert sum(all(p[i] != i for i in range(3)) for p in permutations(range(5))) == 64


@proves("cse-2005-cs-44", "cse-2000-a-1-1")
def boxes():
    """15 pairs can all differ and 16 cannot; 8 cards can fail and 9 cannot. Remainders mod 3 and mod 6 of one number give 6 boxes, not 18."""
    assert len({(a % 3, b % 5) for a in range(30) for b in range(30)}) == 15
    pick("cse-2005-cs-44", {l: int(t) == 16 for l, t in options("cse-2005-cs-44").items()})
    assert len({(a % 3, a % 6) for a in range(100)}) == 6
    worst = max(sum(c) for c in product(range(14), repeat=4) if max(c) < 3)
    pick("cse-2000-a-1-1", {l: int(t) == worst + 1 for l, t in options("cse-2000-a-1-1").items()})
    assert max(sum(c) for c in product(range(14), repeat=4) if c[0] < 3) + 1 == 42


@proves("cse-2008-cs-24", "cse-1994-b-37-c", "cse-1994-b-37-d")
def odd_and_even():
    """P = Q - k; the border of a square of side i has 2i + 1 dots; twice the sum to n - 1, plus n, is n squared."""
    forms = {"A": lambda q, k: q - k, "B": lambda q, k: q + k, "C": lambda q, k: q, "D": lambda q, k: q + 2 * k}
    pick("cse-2008-cs-24", {l: all(sum(range(1, 2 * k, 2)) == f(sum(range(2, 2 * k + 1, 2)), k) for k in range(1, 40)) for l, f in forms.items()})
    assert [l for l, f in forms.items() if f(2, 1) == 1] == ["A"]
    for n in range(1, 40):
        for i in range(n):
            assert sum(max(x, y) == i for x in range(n) for y in range(n)) == 2 * i + 1
        assert sum(2 * i + 1 for i in range(n)) == n * n == 2 * sum(range(n)) + n
        assert sum(range(n)) + n == n * (n + 1) // 2


@proves("cse-2015-1-cs-26")
def ninety_nine():
    """1 - 1/100; with a gap of 2 more pieces stay."""
    key("cse-2015-1-cs-26", float(sum(F(1, x * (x + 1)) for x in range(1, 100))))
    assert sum(F(1, x * (x + 2)) for x in range(1, 100)) != 1 - F(1, 101)


@proves("it-2004-it-34")
def harmonic_sum():
    """B, C and D are equal for every n, A is not: n = 1 already shows it."""
    H = harmonic
    f = {"A": lambda n: n * H(n + 1) - (n + 1), "B": lambda n: (n + 1) * H(n) - n, "C": lambda n: (n + 1) * H(n) - n, "D": lambda n: (n + 1) * H(n + 1) - (n + 1)}
    good = [l for l, g in f.items() if all(g(n) == sum(H(j) for j in range(1, n + 1)) for n in range(1, 25))]
    assert good == ["B", "C", "D"] and f["A"](1) == F(-1, 2)
    key("it-2004-it-34", "B")
    o = options("it-2004-it-34")
    assert o["B"].strip() == o["C"].strip()


if __name__ == "__main__":
    print("17 past questions of chapter 9 worked out")
