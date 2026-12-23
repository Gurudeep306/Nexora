"""Chapter 3: every trick, where it works and where the lesson says that it fails."""
from itertools import product
from math import comb, gcd, lcm

import _examples03  # noqa: F401  (proves the folded examples)
import ch03_pyqs  # noqa: F401  (proves the shortcuts of the past questions)
from _examples03 import prime
from _lib03 import E, fs, law, pairs_with, powerset
from _tricks import finish, proves


@proves("trick-braces")
def braces():
    """{1} ⊆ {1, {2}}; and X ∈ P(A) means X ⊆ A, for all subsets of a set with a set inside."""
    A = fs(1, fs(2))
    assert fs(1) <= A and fs(1) not in A
    assert all((X in powerset(A)) == (X <= A) for X in powerset(fs(1, 2, fs(2))))


@proves("trick-commas")
def commas():
    """Three elements, 8 subsets; a repeated element does not count, and ∅ has none."""
    assert len(powerset(fs(fs(1, 2, 3), fs(4), 5))) == 8
    assert len({1, 1, 2}) == 2 and len(E) == 0


@proves("trick-places")
def places():
    """Every condition that allows c of the four places gives c^n. Equal sizes: C(2n, n), 6 for n = 2, no power for n = 2."""
    where = {"both": (1, 1), "A": (1, 0), "B": (0, 1), "none": (0, 0)}
    for open_ in powerset(where):
        spots = {where[w] for w in open_}
        assert all(pairs_with(n, lambda A, B: all(((x in A), (x in B)) in spots for x in range(n))) == len(open_)**n for n in range(5))
    assert all(pairs_with(n, lambda A, B: len(A) == len(B)) == comb(2 * n, n) for n in range(6)) and comb(4, 2) == 6
    assert 6 not in {c**2 for c in range(10)} and 3**6 == 729


@proves("trick-extreme")
def extreme():
    """(A ∪ B) − A with A = ∅ is B; A − C and A ∪ C agree at C = ∅ and part at C = U."""
    assert law(lambda U, A, B, C: (E | B) - E == B and A - E == A | E == A)
    assert not law(lambda U, A, B, C: A - U == A | U)


@proves("trick-element")
def one_element():
    """A law of set expressions holds for all sets exactly when it holds for one element in each region. With A ⊆ B a difference in “A, not B” refutes nothing."""
    f, g = (lambda A, B, C: (A - B) - C), (lambda A, B, C: A - (B - C))
    U = fs(0)
    bad = [w for w in product((0, 1), repeat=3) if f(*(U if x else E for x in w)) != g(*(U if x else E for x in w))]
    assert (1, 0, 1) in bad and all(w[0] and w[2] for w in bad)
    assert not law(lambda U, A, B, C: A | B == B) and law(lambda U, A, B, C: not A <= B or A | B == B)


@proves("trick-cancel")
def cancel():
    """A ⊕ B ⊕ C ⊕ A ⊕ C = B; (A ∪ B) ⊕ B is A − B, not A."""
    assert law(lambda U, A, B, C: A ^ B ^ C ^ A ^ C == B and A | (B ^ B) == A and (A | B) ^ B == A - B)
    assert not law(lambda U, A, B, C: (A | B) ^ B == A)


@proves("trick-try")
def extreme_sets():
    """X − Y = Y − X breaks on ∅ and {1}; |X| ≠ 2 survives ∅, S and the single elements and is still false."""
    S = fs(*range(1, 6))
    assert E - fs(1) != fs(1) - E
    assert all(len(X) != 2 for X in (E, S, fs(1), fs(2))) and any(len(X) == 2 for X in powerset(S))


@proves("trick-overlap")
def overlap():
    """The smallest overlap is max(0, a + b − n)."""
    for n in range(1, 7):
        P = powerset(range(n))
        for a, b in product(range(n + 1), repeat=2):
            assert min(len(X & Y) for X in P if len(X) == a for Y in P if len(Y) == b) == max(0, a + b - n)
    assert 5 + 4 - 7 == 2


@proves("trick-small")
def small_cases():
    """Sums of odd numbers 1, 4, 9; n and 2^(n − 1) agree at 1 and 2 only."""
    assert [sum(range(1, 2 * n, 2)) for n in (1, 2, 3)] == [1, 4, 9] and [2 * n - 1 for n in (1, 2, 3)] == [1, 3, 5]
    assert [n for n in range(1, 50) if n == 2**(n - 1)] == [1, 2]


@proves("trick-one")
def one_is_enough():
    """n² − n + 11 is prime ten times and not at 11."""
    assert all(prime(n * n - n + 11) for n in range(1, 11)) and not prime(121)


@proves("trick-turn")
def turned():
    """3n + 2 with n = 2k is even; a claim and its converse are different: 'n divisible by 4 gives n even' has a false converse."""
    assert all((3 * 2 * k + 2) % 2 == 0 for k in range(50))
    assert all(n % 2 == 0 for n in range(0, 100, 4)) and any(n % 2 == 0 and n % 4 for n in range(100))


@proves("trick-lcm")
def divide_first():
    """lcm = a / gcd · b for two numbers; for 2, 4, 8 the product law fails."""
    assert all(a // gcd(a, b) * b == lcm(a, b) for a in range(1, 90) for b in range(1, 90))
    assert lcm(20, 50) == 100 and gcd(2, 4, 8) == 2 and lcm(2, 4, 8) == 8 and 2 * 4 * 8 == 64 != 2 * 8


@proves("trick-text")
def finite_texts():
    """Finitely many texts of each length over a fixed keyboard, so all of them stand in one list."""
    assert all(len(list(product("ab;", repeat=n))) == 3**n for n in range(8))


@proves("trick-free")
def free_choices():
    """Two choices from ℕ: a pair, numbered by the walk. n yes-or-no choices: 2^n rows, more than n for every n."""
    walk = [(s - j, j) for s in range(30) for j in range(s + 1)]
    assert len(set(walk)) == len(walk) and all(2**n > n for n in range(200))


@proves("trick-rows")
def rows_inside():
    """0/1 rows of length n give 2^n different functions; those with finitely many 1s have the numbers 0, 1, 2, …"""
    assert all(len(set(product((0, 1), repeat=n))) == 2**n for n in range(10))
    assert sorted(sum(2**i * b for i, b in enumerate(r)) for r in product((0, 1), repeat=8)) == list(range(256))


@proves("trick-negate")
def all_finite():
    """Finitely many finite sets: the union has at most the sum of the sizes. {0}, {1}, …: the union grows without end."""
    P = powerset(range(3))
    assert all(len(A | B | C) <= len(A) + len(B) + len(C) for A in P for B in P for C in P)
    assert all(len(set().union(*({i} for i in range(n)))) == n for n in range(1, 60))


finish("03-sets-and-proofs")
