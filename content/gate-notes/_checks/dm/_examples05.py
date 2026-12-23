"""Chapter 5: every folded example of the lessons, worked out on all functions between small sets. ch05_tricks.py imports this file."""
from itertools import product
from math import comb, factorial, gcd

from _tricks import proves


def funs(m, n):
    """All functions from {0, …, m − 1} to {0, …, n − 1}, as rows of values."""
    return list(product(range(n), repeat=m))


def one(f):
    return len(set(f)) == len(f)


def onto(f, n):
    return set(f) == set(range(n))


def img(f, E):
    return {f[x] for x in E}


def pre(f, D):
    return {x for x in range(len(f)) if f[x] in D}


def subsets(n):
    return [{x for x in range(n) if k >> x & 1} for k in range(1 << n)]


def groups(ties, top, small):
    """How many groups the ties make among 1 … small, when numbers up to top may be used on the way."""
    up = list(range(top + 1))

    def root(x):
        while up[x] != x:
            x = up[x]
        return x
    for a, b in ties(top):
        if 1 <= a <= top and 1 <= b <= top:
            up[root(a)] = root(b)
    return len({root(x) for x in range(1, small + 1)})


def halve_or_add(k):
    return lambda top: [(n, n // 2 if n % 2 == 0 else n + k) for n in range(1, top + 1)]


# ── Lesson 1 ────────────────────────────────────────────────────────────────

@proves("ex-double")
def double():
    """n → 2n never meets and misses the odd numbers."""
    f = [2 * n for n in range(500)]
    assert one(f) and not any(y % 2 for y in f)


@proves("ex-floor")
def floor_half():
    """n → ⌊n/2⌋: 0 and 1 meet, and k is reached from 2k."""
    assert 0 // 2 == 1 // 2 and all(2 * k // 2 == k for k in range(500))


@proves("ex-mod")
def step_on_a_clock():
    """x → ax + b mod n is a bijection exactly when gcd(a, n) = 1, whatever b; inputs n/d apart meet."""
    for n, a, b in product(range(2, 13), range(13), range(4)):
        f = [(a * x + b) % n for x in range(n)]
        d = gcd(a, n)
        assert (one(f) and onto(f, n)) == (d == 1) and (d == 1 or f[0] == f[n // d])
    assert [a for a in range(6) if gcd(a, 6) == 1] == [1, 5]


@proves("ex-switch")
def even_up_odd_down():
    """f is its own inverse."""
    f = lambda n: n + 1 if n % 2 == 0 else n - 1                                # noqa: E731
    assert all(f(f(n)) == n for n in range(500)) and sorted(f(n) for n in range(500)) == list(range(500))


@proves("ex-turn")
def turn():
    """a→2, b→3, c→1 turned round."""
    assert {y: x for x, y in {"a": 2, "b": 3, "c": 1}.items()} == {1: "c", 2: "a", 3: "b"}


@proves("ex-clock")
def undo():
    """The inverse of 3x + 5 mod 7 is 5y + 3."""
    assert all((5 * ((3 * x + 5) % 7) + 3) % 7 == x for x in range(7)) and 15 % 7 == 1 and -25 % 7 == 3


@proves("ex-back")
def who_went_there():
    """(2, 1) → (8, 3), and (u − 2v, 3v − u) undoes (3x + 2y, x + y) on the integers."""
    f = lambda x, y: (3 * x + 2 * y, x + y)                                     # noqa: E731
    assert f(2, 1) == (8, 3)
    assert all(f(u - 2 * v, 3 * v - u) == (u, v) for u, v in product(range(-20, 21), repeat=2))


@proves("ex-left")
def five_to_three():
    """5 → 3: onto exists, one-one not; 3 → 5 the other way round. An onto function one way goes with a one-one function back."""
    for m, n in product(range(1, 6), repeat=2):
        assert any(map(one, funs(m, n))) == (m <= n) and any(onto(f, n) for f in funs(m, n)) == (m >= n)


@proves("ex-sizes")
def squares_and_powers():
    """n² = 2ⁿ only at 2 and 4; from 5 on 2ⁿ is larger."""
    assert [n for n in range(1, 60) if n * n == 2**n] == [2, 4] and all(2**n > n * n for n in range(5, 200))


@proves("ex-evens")
def four_n():
    """4n misses 2; 2n reaches every even number once."""
    assert 2 not in {4 * n for n in range(100)} and [2 * n for n in range(100)] == list(range(0, 200, 2))


@proves("ex-period")
def every_fourth():
    """f(x + 4) = f(x): 4 groups."""
    assert groups(lambda top: [(n, n + 4) for n in range(1, top - 3)], 200, 100) == 4


@proves("ex-three")
def rule_with_three():
    """Halve, or add 3: two groups."""
    assert groups(halve_or_add(3), 400, 100) == 2


@proves("ex-fifteen")
def one_stays():
    """Functions on 5 elements with f(f(x)) = x and exactly one fixed element: 15."""
    good = [f for f in funs(5, 5) if all(f[f[x]] == x for x in range(5)) and sum(f[x] == x for x in range(5)) == 1]
    assert len(good) == 15 == 5 * 3


# ── Lesson 2 ────────────────────────────────────────────────────────────────

SMALL = [(f, g, b, c) for a, b, c in product((1, 2, 3), repeat=3) for f in funs(a, b) for g in funs(b, c)]


def trip(f, g):
    return tuple(g[y] for y in f)


@proves("ex-both")
def both_parts():
    """One-one and onto pass on to the trip."""
    for f, g, b, c in SMALL:
        assert not (one(f) and one(g)) or one(trip(f, g))
        assert not (onto(f, b) and onto(g, c)) or onto(trip(f, g), c)


@proves("ex-equal")
def equal_sizes():
    """Three sets of size 3 and an onto trip: f and g are bijections."""
    for f in funs(3, 3):
        for g in funs(3, 3):
            assert not onto(trip(f, g), 3) or (one(f) and onto(f, 3) and one(g) and onto(g, 3))


@proves("ex-round")
def there_and_back():
    """g(f(x)) = x with f not onto, g not one-one; f(g(3)) is 1."""
    f, g = {"a": 1, "b": 2}, {1: "a", 2: "b", 3: "a"}
    assert all(g[f[x]] == x for x in f) and set(f.values()) != set(g) and f[g[3]] == 1


@proves("ex-only-first")
def one_one_last():
    """Trip onto and g one-one: f is onto."""
    assert all(onto(f, b) for f, g, b, c in SMALL if onto(trip(f, g), c) and one(g))


ALL_F = [(f, n) for m, n in product((1, 2, 3), repeat=2) for f in funs(m, n)]


@proves("ex-compute")
def remainders():
    """x mod 3 on 0 … 7."""
    f = [x % 3 for x in range(8)]
    assert img(f, {1, 4, 5}) == {1, 2} and pre(f, {1}) == {1, 4, 7} and pre(f, {3}) == set()


@proves("ex-grow")
def grow():
    """E ⊆ f⁻¹(f(E)); equal for all E exactly for one-one f."""
    for f, n in ALL_F:
        S = subsets(len(f))
        assert all(E <= pre(f, img(f, E)) for E in S) and all(E == pre(f, img(f, E)) for E in S) == one(f)


@proves("ex-shrink")
def shrink():
    """f(f⁻¹(D)) ⊆ D; equal for all D exactly for onto f."""
    for f, n in ALL_F:
        S = subsets(n)
        assert all(img(f, pre(f, D)) <= D for D in S) and all(img(f, pre(f, D)) == D for D in S) == onto(f, n)


@proves("ex-minus")
def minus():
    """f(E) − f(F) ⊆ f(E − F) always; the other direction for all E, F exactly for one-one f."""
    for f, n in ALL_F:
        S = subsets(len(f))
        assert all(img(f, E) - img(f, F) <= img(f, E - F) for E in S for F in S)
        assert all(img(f, E - F) <= img(f, E) - img(f, F) for E in S for F in S) == one(f)


# ── Lesson 3 ────────────────────────────────────────────────────────────────

@proves("ex-bool")
def boolean():
    """2^(2^k) columns for the 2^k rows."""
    assert all(len(funs(2**k, 2)) == 2**2**k for k in range(5)) and len(funs(4, 2)) == 16


@proves("ex-uses")
def takes_one():
    """At least once the value 1: 27 − 8 = 19."""
    assert sum(1 in f for f in funs(3, 3)) == 19 == 3**3 - 2**3


@proves("ex-factor")
def sixty_four():
    """64 = n^m in four ways."""
    assert {(m, n) for m in range(1, 10) for n in range(1, 65) if n**m == 64} == {(1, 64), (2, 8), (3, 4), (6, 2)}


@proves("ex-partial")
def partial():
    """Partial functions listed by their set of defined inputs: (n + 1)^m."""
    for m, n in product(range(5), range(4)):
        assert sum(comb(m, k) * len(funs(k, n)) for k in range(m + 1)) == (n + 1)**m


@proves("ex-shrink-tree")
def fewer_choices():
    """One-one functions: 2 → 4 has 12, 5 → 4 has none."""
    assert sum(map(one, funs(2, 4))) == 12 == 4 * 3 and not any(map(one, funs(5, 4)))


@proves("ex-must-hit")
def must_hit():
    """3 → 5, one-one, hits a given target: 36 of 60."""
    good = [f for f in funs(3, 5) if one(f)]
    assert len(good) == 60 and sum(0 in f for f in good) == 36 == 3 * 4 * 3 and 4 * 3 * 2 == 24


@proves("ex-level")
def never_falling():
    """f(1) ≤ f(2) ≤ …: C(n + m − 1, m)."""
    for m, n in product(range(1, 5), repeat=2):
        assert sum(all(a <= b for a, b in zip(f, f[1:])) for f in funs(m, n)) == comb(n + m - 1, m)
    assert comb(4, 2) == 6 and sum(f[0] < f[1] for f in funs(2, 3)) == 3 == sum(f[0] == f[1] for f in funs(2, 3))


@proves("ex-half")
def half():
    """One-one 3 → 5 with f(1) < f(2): 30."""
    assert sum(one(f) and f[0] < f[1] for f in funs(3, 5)) == 30


def onto_sum(m, n):
    return sum((-1)**j * comb(n, j) * (n - j)**m for j in range(n + 1))


@proves("ex-perm")
def three_onto_three():
    """n → n: onto is one-one, n! of them."""
    assert all(sum(onto(f, n) for f in funs(n, n)) == factorial(n) and all(onto(f, n) == one(f) for f in funs(n, n)) for n in range(1, 6))


@proves("ex-miss")
def four_onto_three():
    """4 → 3: 81 − 48 + 3 = 36."""
    assert sum(onto(f, 3) for f in funs(4, 3)) == 36 == 81 - 48 + 3 == onto_sum(4, 3)


@proves("ex-jobs")
def jobs():
    """5 → 4 onto: 240."""
    assert sum(onto(f, 4) for f in funs(5, 4)) == 240 == comb(5, 2) * factorial(4) == onto_sum(5, 4)


@proves("ex-subsets")
def yes_or_no():
    """Functions from P(3 elements) to {0, 1} and P(P(3 elements)): 256 each."""
    assert len(funs(len(subsets(3)), 2)) == 256 == 2**2**3


@proves("ex-curry")
def two_inputs():
    """A → (B → C) and A × B → C: 64 each, and (z^y)^x = z^(xy)."""
    assert len(funs(3, len(funs(2, 2)))) == 64 == len(funs(3 * 2, 2))
    assert all((z**y)**x == z**(x * y) for x, y, z in product(range(1, 6), repeat=3))


@proves("ex-tower")
def sets_of_relations():
    """2 · 2 pairs, 2^4 relations, 2^16 sets of relations."""
    assert len(subsets(4)) == 16 and 2**16 == 65536
