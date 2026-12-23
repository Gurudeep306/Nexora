"""Chapter 3: every folded example of the lessons, worked out. ch03_tricks.py imports this file."""
from itertools import combinations, product
from math import comb, factorial, gcd, isqrt, lcm

from _lib03 import E, fs, law, pairs_with, powerset
from _tricks import proves


def prime(n):
    return n > 1 and all(n % q for q in range(2, isqrt(n) + 1))


# ── Lesson 1 ────────────────────────────────────────────────────────────────

@proves("ex-empty")
def the_empty_set():
    """∅ ∈ {∅}, ∅ ⊆ {∅}, and ∅ has no element."""
    assert E in fs(E) and E <= fs(E) and E not in E and len(fs(E)) == 1


@proves("ex-chain")
def one_level():
    """∈ does not pass through two levels; ⊆ does, for all subsets of a small set."""
    B, C = fs(1), fs(fs(1))
    assert 1 in B and B in C and 1 not in C
    P = powerset(range(3))
    assert all(X <= Z for X in P for Y in P for Z in P if X <= Y and Y <= Z)


@proves("ex-own")
def own_elements():
    """S ∩ P(S) is all of S for {∅, {∅}} and for the set one level higher."""
    S = fs(E, fs(E))
    T = S | {S}
    assert S & powerset(S) == S and len(S) == 2
    assert T & powerset(T) == T and len(T) == 3


@proves("ex-inout")
def in_and_out():
    """1 in, 2 out: 4 subsets."""
    assert sum(1 in s and 2 not in s for s in powerset(range(1, 5))) == 2**2 == 4


@proves("ex-tower")
def tower():
    """|P(P(P(∅)))| = 4, and its members are the subsets of {∅, {∅}}."""
    one, two = powerset(E), powerset(powerset(E))
    three = powerset(two)
    assert [len(one), len(two), len(three)] == [1, 2, 4]
    assert two == fs(E, fs(E)) and three == fs(E, fs(E), fs(fs(E)), two)


@proves("ex-toggle")
def even_subsets():
    """Half of the subsets have even size, by counting and by the partners."""
    for n in range(1, 11):
        P = powerset(range(n))
        assert sum(len(s) % 2 == 0 for s in P) == 2**(n - 1)
        assert all((len(s) - len(s ^ {0})) % 2 for s in P)
    assert 2**9 == 512


@proves("ex-tree")
def nine_pairs():
    """A ⊆ B in {1, 2}: 9 pairs."""
    assert pairs_with(2, lambda A, B: A <= B) == 3 * 3 == 9


@proves("ex-proper")
def proper_pairs():
    """A ⊂ B, not equal: 3^n − 2^n."""
    assert all(pairs_with(n, lambda A, B: A < B) == 3**n - 2**n for n in range(6))
    assert 3**4 - 2**4 == 65


@proves("ex-three-sets")
def chain_of_three():
    """A ⊆ B ⊆ C: 4^n triples; a chain of k sets (k + 1)^n."""
    for n in range(4):
        P = powerset(range(n))
        assert sum(1 for A in P for B in P for C in P if A <= B <= C) == 4**n
        assert sum(1 for t in product(P, repeat=4) if t[0] <= t[1] <= t[2] <= t[3]) == 5**n if n < 3 else True
    assert 4**5 == 1024


@proves("ex-meet")
def one_shared():
    """|A ∩ B| = 1: n · 3^(n − 1) pairs."""
    assert all(pairs_with(n, lambda A, B: len(A & B) == 1) == n * 3**(n - 1) for n in range(1, 6))
    assert 4 * 27 == 108


# ── Lesson 2 ────────────────────────────────────────────────────────────────

@proves("ex-absorb")
def absorption():
    """A ∪ (A ∩ B) = A ∩ (A ∪ B) = A."""
    assert law(lambda U, A, B, C: A | (A & B) == A == A & (A | B))


@proves("ex-twice")
def subtract_twice():
    """A − (A − B) = A ∩ B."""
    assert law(lambda U, A, B, C: A - (A - B) == A & B)


@proves("ex-ring")
def ring():
    """The three differences leave out exactly the middle of the union."""
    assert law(lambda U, A, B, C: (A - B) | (B - C) | (C - A) | (A & B & C) == A | B | C)
    assert law(lambda U, A, B, C: (A - B) | (B - C) | (C - A) == (A | B | C) - (A & B & C))


@proves("ex-swap")
def swap():
    """A − B = B − A exactly when A = B."""
    assert law(lambda U, A, B, C: (A - B == B - A) == (A == B))


@proves("ex-spread")
def spread():
    """∩ spreads over −, ∪ does not; the element in A alone shows it."""
    assert law(lambda U, A, B, C: A & (B - C) == (A & B) - (A & C))
    A, B, C = fs(1), E, E
    assert 1 in A | (B - C) and 1 not in (A | B) - (A | C)


@proves("ex-demorgan")
def under_minus():
    """A − (B ∪ C) = (A − B) ∩ (A − C); with ∪ an element of A and B only refutes it."""
    assert law(lambda U, A, B, C: A - (B | C) == (A - B) & (A - C))
    A, B, C = fs(1), fs(1), E
    assert 1 in (A - B) | (A - C) and 1 not in A - (B | C)


@proves("ex-cancel")
def cancel_both():
    """Equal unions and equal intersections with A give B = C; the unions alone do not."""
    assert law(lambda U, A, B, C: B == C or A | B != A | C or A & B != A & C)
    assert not law(lambda U, A, B, C: B == C or A | B != A | C)
    assert law(lambda U, A, B, C: U | B == U | C)


@proves("ex-self")
def special_partners():
    """A ⊕ A = ∅, A ⊕ ∅ = A, A ⊕ U = the complement."""
    assert law(lambda U, A, B, C: A ^ A == E and A ^ E == A and A ^ U == U - A)


@proves("ex-three")
def odd_number():
    """A ⊕ B ⊕ C keeps the elements in an odd number of the sets."""
    assert law(lambda U, A, B, C: A ^ B ^ C == {x for x in U if ((x in A) + (x in B) + (x in C)) % 2})


@proves("ex-solve")
def unknown_set():
    """A ⊕ X = {1, 2, 3} has the one solution {0, 2}."""
    A = fs(0, 1, 3)
    assert [X for X in powerset(range(5)) if A ^ X == fs(1, 2, 3)] == [fs(0, 2)]


@proves("ex-size")
def size_of_xor():
    """|A ⊕ B| = |A| + |B| − 2|A ∩ B|, and 13 for 12, 9 and 4."""
    assert law(lambda U, A, B, C: len(A ^ B) == len(A) + len(B) - 2 * len(A & B))
    A, B = fs(*range(12)), fs(*range(8, 17))
    assert (len(A), len(B), len(A & B), len(A ^ B)) == (12, 9, 4, 13)


P3 = powerset(range(1, 4))


@proves("ex-inside")
def smaller_or_larger():
    """X ∩ Y ⊆ X always; X ⊆ X ∩ Y exactly when X ⊆ Y."""
    assert all(X & Y <= X and (X <= X & Y) == (X <= Y) for X in P3 for Y in P3)


@proves("ex-less")
def subtract_sizes():
    """|X − Y| = |X| − |Y| exactly when Y ⊆ X."""
    assert all((len(X - Y) == len(X) - len(Y)) == (Y <= X) and len(X - Y) == len(X) - len(X & Y) for X in P3 for Y in P3)


@proves("ex-sum")
def size_laws():
    """The union and intersection law always, the ⊕ law only for disjoint sets."""
    assert all(len(X | Y) + len(X & Y) == len(X) + len(Y) and (len(X ^ Y) == len(X) + len(Y)) == (not X & Y) for X in P3 for Y in P3)


# ── Lesson 3 ────────────────────────────────────────────────────────────────

@proves("ex-odd")
def odd_numbers():
    """1 + 3 + … + (2n − 1) = n², and the step adds 2n + 1."""
    assert all(sum(range(1, 2 * n, 2)) == n * n and n * n + 2 * n + 1 == (n + 1)**2 for n in range(1, 200))


@proves("ex-stamps")
def four_and_five():
    """Every amount from 12 on is 4a + 5b; 11 is not. With fewer than 4 bases a chain never starts."""
    ok = {4 * a + 5 * b for a in range(60) for b in range(60)}
    assert 11 not in ok and all(n in ok for n in range(12, 200))
    for k in range(1, 5):
        reached = set(range(12, 12 + k))
        for n in range(12, 200):
            if n in reached:
                reached.add(n + 4)
        assert (set(range(12, 200)) <= reached) == (k == 4)


@proves("ex-polygon")
def new_corner():
    """Diagonals counted as pairs of corners that are not neighbours: 27, then 8 more, 35."""
    def diagonals(n):
        return sum((j - i) % n not in (1, n - 1) for i, j in combinations(range(n), 2))
    assert diagonals(9) == 27 and diagonals(10) == 35 == 10 * 7 // 2 and (9 - 2) + 1 == 8
    assert all(diagonals(n) == n * (n - 3) // 2 and diagonals(n + 1) - diagonals(n) == n - 1 for n in range(3, 30))


@proves("ex-horses")
def broken_step():
    """The two groups of n among n + 1 horses overlap except when n = 1."""
    assert all(bool(set(range(1, n + 1)) & set(range(n))) == (n > 1) for n in range(1, 50))


@proves("ex-hunt")
def eleven():
    """n² − n + 11 is prime for 1 to 10 and fails first at 11."""
    assert next(n for n in range(1, 100) if not prime(n * n - n + 11)) == 11 and 11 * 11 - 11 + 11 == 11**2


@proves("ex-irrational")
def surds():
    """Numbers p + q√2 as pairs: the irrational ones have q ≠ 0; adding a rational keeps q, and √2 + (1 − √2) = 1."""
    some = [(p, q) for p in range(-3, 4) for q in range(-3, 4)]
    assert all((p + r, q)[1] != 0 for p, q in some if q for r in range(-3, 4))
    assert (0 + 1, 1 - 1) == (1, 0)


@proves("ex-long")
def forty():
    """n² + n + 41 fails first at 40; 6 divides n(n + 1)(n + 2) for every remainder of n mod 6, so for all n."""
    assert next(n for n in range(100) if not prime(n * n + n + 41)) == 40 and 40**2 + 40 + 41 == 41 * 41
    assert all(n * (n + 1) * (n + 2) % 6 == 0 for n in range(6))


@proves("ex-iff")
def both_directions():
    """ab is even exactly when a or b is even, tried on all remainders mod 2; not when both are."""
    assert all((a * b % 2 == 0) == (a % 2 == 0 or b % 2 == 0) for a in range(2) for b in range(2))
    assert 2 * 3 % 2 == 0 and 3 % 2


@proves("ex-coprime")
def lights():
    """9 and 10: the first common multiple is 90."""
    assert next(t for t in range(1, 1000) if t % 9 == 0 and t % 10 == 0) == 90 == 9 * 10 and gcd(9, 10) == 1


@proves("ex-share")
def four_pairs():
    """gcd 4 and lcm 24: four ordered pairs."""
    assert {(a, b) for a in range(1, 25) for b in range(1, 25) if gcd(a, b) == 4 and lcm(a, b) == 24} == {(4, 24), (24, 4), (8, 12), (12, 8)}


@proves("ex-twos")
def factorial_ten():
    """2^8 divides 10! and 2^9 does not; 10! = 3628800 ends in two zeros."""
    assert factorial(10) == 3628800 and factorial(10) % 2**8 == 0 and factorial(10) % 2**9 and 5 + 2 + 1 == 8 and 2**8 == 256
    assert factorial(10) % 100 == 0 and factorial(10) % 1000


# ── Lesson 4 ────────────────────────────────────────────────────────────────

@proves("ex-integers")
def integers():
    """0, 1, −1, 2, −2, …: k gets 2k − 1, −k gets 2k. One number each, both ways."""
    place = {k: 2 * k - 1 if k > 0 else -2 * k for k in range(-500, 501)}
    assert sorted(place.values()) == list(range(1001)) and [k for k, _ in sorted(place.items(), key=lambda x: x[1])][:5] == [0, 1, -1, 2, -2]


@proves("ex-strings")
def strings():
    """2^n strings of length n; before b in dictionary order come all of a, aa, aaa, …"""
    words = [w for n in range(8) for w in map("".join, product("ab", repeat=n))]
    assert all(sum(len(w) == n for w in words) == 2**n for n in range(8)) and words[5] == "ba"
    assert all("a" * k < "b" for k in range(1, 100))


@proves("ex-fractions")
def fractions():
    """The walk along p + q = 2, 3, … that skips p/q with a common factor meets every fraction with p, q ≤ 20 exactly once."""
    from fractions import Fraction
    seen = [Fraction(s - q, q) for s in range(2, 42) for q in range(1, s) if gcd(s - q, q) == 1]
    assert len(seen) == len(set(seen)) and all(Fraction(p, q) in set(seen) for p in range(1, 21) for q in range(1, 21))
    assert Fraction(2, 2) == Fraction(1, 1)


@proves("ex-polynomials")
def polynomials():
    """Finitely many integer polynomials for each height (degree + sum of |coefficients|), and at most d roots each: checked on the integer roots."""
    for h in range(1, 6):
        ps = [c for d in range(h) for c in product(range(-h, h + 1), repeat=d + 1) if c[-1] and d + sum(map(abs, c)) == h]
        assert 0 < len(ps) < 10**4
        assert all(sum(sum(a * x**i for i, a in enumerate(c)) == 0 for x in range(-10, 11)) <= len(c) - 1 for c in ps)


@proves("ex-flip")
def missing_row():
    """The changed diagonal of 1011, 0010, 1101, 0111 is 0110 and differs from each row at its own place."""
    rows = ["1011", "0010", "1101", "0111"]
    new = "".join("10"[int(r[i])] for i, r in enumerate(rows))
    assert new == "0110" and all(new[i] != r[i] for i, r in enumerate(rows))


@proves("ex-finite")
def finite_sets():
    """In the numbering by powers of 2, set i never holds i, so the changed diagonal is all of ℕ: infinite."""
    assert all(not n >> n & 1 for n in range(2000))


@proves("ex-languages")
def languages():
    """A language over the first k strings is one row of k bits: 2^k of them, all different."""
    for k in range(1, 8):
        assert len(powerset(range(k))) == 2**k


@proves("ex-full")
def sum_of_sizes():
    """|S1 ∪ … ∪ S4| ≤ 2 + 4 + 1 + 3 = 10, reached when no two share an element."""
    assert 2 + 4 + 1 + 3 == 10 == len(set(range(0, 2)) | set(range(2, 6)) | {6} | {7, 8, 9})
    assert all(len(A | B) <= len(A) + len(B) for A in P3 for B in P3)


@proves("ex-intersect")
def evens_and_odds():
    """No number is even and odd."""
    assert not set(range(0, 1000, 2)) & set(range(1, 1000, 2))


@proves("ex-many")
def rows_and_columns():
    """The walk along the diagonals numbers the pairs without a gap and without a repeat."""
    walk = [(s - j, j) for s in range(60) for j in range(s + 1)]
    assert len(set(walk)) == len(walk) and all(walk.index((i, j)) == comb(i + j + 1, 2) + j for i in range(12) for j in range(12))
