"""Chapter 5: every trick, where it works and where the lesson says that it fails."""
from itertools import product
from math import comb, factorial, log2, perm

import _examples05  # noqa: F401  (proves the folded examples)
import ch05_pyqs  # noqa: F401  (proves the shortcuts of the past questions)
from _examples05 import ALL_F, SMALL, funs, groups, halve_or_add, img, one, onto, onto_sum, pre, subsets, trip
from _tricks import finish, proves


@proves("trick-try")
def zero_one_minus_one():
    """x² meets at 1 and −1; x³ − 4x gives 0, −3, 3 there and still f(2) = f(0)."""
    f = lambda x: x**3 - 4 * x                                                  # noqa: E731
    assert [f(x) for x in (0, 1, -1)] == [0, -3, 3] and f(2) == f(0) and all(x * x != -1 for x in range(-9, 10))


@proves("trick-pair")
def check_with_a_pair():
    """(3, 1) → (4, 2); (x − y, x + y) keeps (0, 0) and is still wrong."""
    assert (3 + 1, 3 - 1) == (4, 2) and (0 - 0, 0 + 0) == (0, 0) and (4 - 2, 4 + 2) != (3, 1)


@proves("trick-sizes")
def compare_sizes():
    """Finite sets: a bijection exists exactly for equal sizes. For ℕ and the evens the beginning looks unequal, and n → 2n pairs them."""
    assert all(any(one(f) and onto(f, n) for f in funs(m, n)) == (m == n) for m, n in product(range(1, 6), repeat=2))
    assert len(funs(5, 2)) == len(subsets(5)) == 32
    assert len(range(0, 100, 2)) < len(range(100)) and [2 * n for n in range(50)] == list(range(0, 100, 2))


@proves("trick-follow")
def follow():
    """1, 6, 3, 8, 4, 2, 1 and 5, 10, 5: two groups. f(n) = f(2n) alone: one group for each odd number."""
    path = [1]
    while len(path) < 7:
        path.append(path[-1] // 2 if path[-1] % 2 == 0 else path[-1] + 5)
    assert path == [1, 6, 3, 8, 4, 2, 1] and groups(halve_or_add(5), 500, 50) == 2
    assert all(groups(lambda top: [(n, 2 * n) for n in range(1, top // 2 + 1)], N, N) == (N + 1) // 2 for N in (10, 50, 101))


@proves("trick-ends")
def ends():
    """Trip onto: the last is onto. Trip one-one: the first is one-one. A last function that is onto does not make the trip onto."""
    assert all(onto(g, c) for f, g, b, c in SMALL if onto(trip(f, g), c)) and all(one(f) for f, g, b, c in SMALL if one(trip(f, g)))
    assert any(onto(g, c) and not onto(trip(f, g), c) for f, g, b, c in SMALL)
    assert {(onto(f, b), one(f)) for f, g, b, c in SMALL if onto(trip(f, g), c)} == set(product((True, False), repeat=2))


@proves("trick-merge")
def merge():
    """A law of ∩, − or sizes that some function breaks is broken by f(1) = f(2); laws of f(f⁻¹(D)) need a missed target."""
    f = (0, 0)
    assert len(img(f, {0, 1})) == 1 and len(img(f, {0})) + len(img(f, {1})) == 2
    assert img(f, set()) != img(f, {0}) & img(f, {1})
    assert all(img(f, pre(f, D)) == D for D in subsets(1)) and img((0, 0), pre((0, 0), {1})) != {1}


@proves("trick-one")
def single_target():
    """n = 1 leaves n^m of the four usual options; n^(2m) agrees there and differs from the 2 functions for m = 1, n = 2."""
    for m in range(2, 9):
        assert [h == 1 for h in (1**m, m**1, m * 1, m + 1)] == [True, False, False, False]
    assert 1**(2 * 3) == 1**3 and 2**1 == 2 == len(funs(1, 2)) != 2**2


@proves("trick-divide")
def fixed_order():
    """Strict order divides by m!, an order of two values by 2; with ≤ it is C(n + m − 1, m)."""
    for m, n in product(range(1, 5), range(1, 6)):
        F = funs(m, n)
        assert sum(all(a < b for a, b in zip(f, f[1:])) for f in F) * factorial(m) == perm(n, m)
        if m > 1:
            assert sum(one(f) and f[0] < f[1] for f in F) * 2 == perm(n, m)
        assert sum(all(a <= b for a, b in zip(f, f[1:])) for f in F) == comb(n + m - 1, m)
    assert perm(5, 3) == 60 and 60 // 6 == 10


@proves("trick-constants")
def minus_two():
    """2^m − 2 for two targets; for three targets 3^m − 3 is too large from m = 2 on."""
    assert all(onto_sum(m, 2) == sum(onto(f, 2) for f in funs(m, 2)) == 2**m - 2 for m in range(1, 9)) and 2**6 - 2 == 62
    assert all(sum(onto(f, 3) for f in funs(m, 3)) < 3**m - 3 for m in range(2, 8))


@proves("trick-one-more")
def one_too_many():
    """n + 1 onto n: C(n + 1, 2) · n!. With two too many both shapes appear."""
    assert all(onto_sum(n + 1, n) == comb(n + 1, 2) * factorial(n) for n in range(1, 9))
    assert sum(onto(f, 3) for f in funs(4, 3)) == 36
    shapes = {tuple(sorted(f.count(y) for y in range(3))) for f in funs(5, 3) if onto(f, 3)}
    assert shapes == {(1, 1, 3), (1, 2, 2)}


@proves("trick-log")
def logarithms():
    """log2 of 2^s is s, of 4^k it is 2k; P(A) → {0, 1}: log2 log2 N = |A|."""
    assert all(log2(len(funs(s, 2))) == s for s in range(1, 10)) and all(log2(4**k) == 2 * k for k in range(1, 10))
    assert all(log2(len(subsets(a))) == a for a in range(1, 8))


assert ALL_F
finish("05-functions")
