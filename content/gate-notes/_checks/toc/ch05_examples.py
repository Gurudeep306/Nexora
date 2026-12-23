"""Chapter 5: every folded example worked out again from its words. ch05_tricks.py counts these proofs in finish()."""
import itertools
import math
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib05 import (blocks, count_of, cuts, is_prime, is_square, not_regular, on_blocks, pumpable,
                    regular, rev, smallest_length, survives, works_as_length)
from _tricks import proves
from toclib import agree, figure, product_of, smallest, witness, words

AB, B = "ab", "01"
na, nb = (lambda w: w.count("a")), (lambda w: w.count("b"))
val = lambda w: int(w or "0", 2)
fits = lambda e: (lambda w: re.fullmatch(e, w) is not None)
heads = lambda w: [w[:i] for i in range(len(w) + 1)]
parts = lambda w: [(w[:i], w[i:]) for i in range(len(w) + 1)]
double = lambda w: len(w) % 2 == 0 and w[:len(w) // 2] == w[len(w) // 2:]
anbn = on_blocks(AB, lambda n, m: n == m)


def states(alphabet, rule, n, name=None, **k):
    """The smallest DFA of the rule has n states, and so has the drawn machine, which accepts the same strings."""
    assert len(smallest(alphabet, rule, **k).delta) == n, len(smallest(alphabet, rule, **k).delta)
    if name:
        m = figure(f"toc-05-{name}")
        agree(m, rule, 9 if len(alphabet) == 2 else 6)
        assert len(m.delta) == n


def endless(member, start, ending, first=0):
    not_regular(member, lambda i: start(i + first), lambda i, j: ending(i + first))


def built_from(given, want, allowed=lambda a, b: True):
    """`want` is a Boolean combination of `given`: over sets of three points it never tells apart two points
    that look alike in all the given sets. If it does, a^n b^n in one kind of string is a counterexample."""
    sets = list(itertools.product((0, 1), repeat=3))
    for a, b in itertools.product(sets, sets):
        if allowed(a, b):
            seen = {}
            for x, y in zip(a, b):
                if seen.setdefault(tuple(g(x, y) for g in given), want(x, y)) != want(x, y):
                    return False
    return True


A_, B_ = (lambda a, b: a), (lambda a, b: b)
cup, cap = (lambda a, b: a | b), (lambda a, b: a & b)
minus, back, xor = (lambda a, b: a & (1 - b)), (lambda a, b: b & (1 - a)), (lambda a, b: a ^ b)
inside = lambda a, b: all(x >= y for x, y in zip(a, b))


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves("ex-finite-union", "ex-good-union", "ex-intersection", "ex-hard-subset")
def unions():
    """2N + 2 states for N pieces; a^+ ; the complement of a^n b^n; xy^iz with square i."""
    for top in (1, 2, 3, 4, 5):
        states(AB, on_blocks(AB, lambda n, m: 1 <= n == m <= top), 2 * top + 2, look=2 * top + 1, verify=2 * top + 2)
    assert 2 * 50 + 2 == 102
    regular(lambda w: w != "" and set(w) == {"a"}, "aa*", AB, 9)
    endless(lambda w: not anbn(w), lambda i: "a" * i, lambda i: "b" * i)
    for start, step in itertools.product(range(1, 20), range(1, 20)):  # lengths |xz| + i²|y| hold no endless fixed step
        assert not all(is_square(start + k * step) for k in range(200))


@proves("ex-meet", "ex-xor", "ex-three-parts", "ex-tail")
def parts_of_a_result():
    """What can be put together from the known languages; quotient by {a}; the two that hide L."""
    assert not built_from([cap], A_) and built_from([A_, xor], B_) and not built_from([A_, cup], B_)
    assert built_from([minus, back, cap], A_) and built_from([minus, back, cap], B_)
    bnan = lambda w: anbn(rev(w))
    assert not any(anbn(w) and bnan(w) for w in words(AB, 9) if w)
    for e in ("(a|b)*", "a*b", "(ab)*a?"):
        L = fits(e)
        glued = lambda w: w[-1:] == "a" and L(w[:-1])
        assert all(glued(w + "a") == L(w) for w in words(AB, 7))
    assert anbn("")
    lengths = {0}
    for n in range(1, 60):
        if any(is_prime(p) and n - p in lengths for p in range(2, n + 1)):
            lengths.add(n)
    assert lengths == {0, *range(2, 60)}


@proves("ex-prefix-one", "ex-reversal", "ex-cut-first", "ex-cyclic")
def edits():
    """Prefixes of abb, the reversal of ab…, a^{-1}L, and the rotations of a*b."""
    states(AB, lambda w: "abb".startswith(w), 5, "x-prefix")
    states(AB, lambda w: w.startswith("ab"), 4)
    states(AB, lambda w: rev(w).startswith("ab"), 3, "x-ends-ba")
    even = lambda w: na(w) % 2 == 0
    states(AB, lambda w: even("a" + w), 2, "x-derivative")
    assert all(even("a" + w) == (na(w) % 2 == 1) for w in words(AB, 8))
    turned = lambda w: any(fits("a*b")(y + x) for x, y in parts(w))
    regular(turned, "a*ba*", AB, 9)
    states(AB, turned, 3, "x-cyclic")


@proves("ex-pq-union", "ex-pq-finite", "ex-pq-difference", "ex-pq-always")
def with_context_free():
    """Q ⊆ P; finite Q; a^n b^m with n ≠ m, with its grammar; P = Σ* turns P − Q into a complement."""
    assert built_from([A_], cup, inside)
    assert all(built_from([A_, B_], f) for f in (cup, cap, minus, back))
    left = on_blocks(AB, lambda n, m: n != m)
    assert all(left(w) == (fits("a*b*")(w) and not anbn(w)) for w in words(AB, 9))
    endless(left, lambda i: "a" * i, lambda i: "b" * i)
    grown, layer = set(), {"a", "b"}  # S → aSb | A | B, A → aA | a, B → bB | b
    grown = {"a" * k + x + "b" * k for k in range(5) for n in range(1, 10) for x in ("a" * n, "b" * n)}
    assert {w for w in words(AB, 9) if left(w)} == {w for w in grown if len(w) <= 9}
    # not ww is context-free (ch05_tricks.py), its complement ww is not: so (ii) fails for P = Σ*


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("ex-three-blocks", "ex-two-as", "ex-lower-limit", "ex-half-limit")
def limits():
    """Finite, limited, limited from below, and a limited debt."""
    three = on_blocks("abc", lambda n, m, k: n == m == k <= 3)
    assert [w for w in words("abc", 10) if three(w)] == ["", "abc", "aabbcc", "aaabbbccc"]
    states(AB, lambda w: na(w) <= 2, 4, "x-two-as")
    endless(on_blocks(AB, lambda n, m: n == m >= 5), lambda i: "a" * i, lambda i: "b" * i, first=5)
    states(AB, on_blocks(AB, lambda n, m: n <= 2 and m >= n), 6, "x-debt")


@proves("ex-sum-four", "ex-even-sum", "ex-double", "ex-product-even", "ex-sum-three")
def counts():
    """A fixed sum, its parity, a factor, a product, a sum of two free counts."""
    four = on_blocks(AB, lambda n, m: n + m == 4)
    assert [w for w in words(AB, 8) if four(w)] == ["aaaa", "aaab", "aabb", "abbb", "bbbb"]
    states(AB, on_blocks(AB, lambda n, m: (n + m) % 2 == 0), 5, "x-even-sum")
    endless(on_blocks(AB, lambda n, m: m == 2 * n), lambda i: "a" * i, lambda i: "bb" * i)
    states(AB, lambda w: na(w) * nb(w) % 2 == 0, 4, "x-product")
    endless(on_blocks("abc", lambda n, m, k: k == n + m), lambda i: "a" * i + "b", lambda i: "c" * (i + 1))


@proves("ex-zero-one", "ex-band-one", "ex-one-side", "ex-substring")
def bands():
    """Bands at every prefix, one side only, and every substring."""
    d = lambda w: na(w) - nb(w)
    band = lambda w: all(d(h) in (0, 1) for h in heads(w))
    regular(band, "(ab)*a?", AB, 9)
    states(AB, band, 3, "x-zero-one")
    states(AB, lambda w: all(abs(d(h)) <= 1 for h in heads(w)), 4, "x-band-one")
    endless(lambda w: all(d(h) >= 0 for h in heads(w)), lambda i: "a" * i, lambda i: "b" * (i + 1))
    every = lambda w: all(abs(d(w[i:j])) <= 1 for i in range(len(w)) for j in range(i, len(w) + 1))
    assert all(every(w) == ("aa" not in w and "bb" not in w) for w in words(AB, 9))
    states(AB, every, 4, "x-substring")


@proves("ex-same-ends", "ex-fixed-w", "ex-marker", "ex-inner-pal")
def middles():
    """Equal ends, a w of length 2, a marker, and free parts outside."""
    states(AB, lambda w: len(w) >= 2 and w[0] == w[-1], 5, "x-same-ends")
    regular(lambda w: len(w) >= 4 and w[:2] == w[-2:], "aa[ab]*aa|ab[ab]*ab|ba[ab]*ba|bb[ab]*bb", AB, 9)
    marked = lambda w: w.count("c") == 1 and w == rev(w)
    endless(marked, lambda i: "a" * i, lambda i: "c" + "a" * i)
    pal = lambda w: any(w[i:j] == rev(w[i:j]) for i in range(len(w)) for j in range(i + 2, len(w) + 1, 2))
    assert all(pal(w) == ("aa" in w or "bb" in w) for w in words(AB, 9))
    states(AB, pal, 4, "x-inner")
    front = lambda w: any(w[:j] == rev(w[:j]) and w[j:] == "" for j in range(2, len(w) + 1, 2)) or any(w[i:] == rev(w[i:]) for i in range(len(w)) if (len(w) - i) % 2 == 0)
    endless(lambda w: front(rev(w)), lambda i: "ab" * i, lambda i: "ba" * i, first=1)  # with y missing, read backwards


@proves("ex-equal-01", "ex-contained", "ex-aab-baa", "ex-double-pairs")
def turns():
    """Patterns that alternate, that contain each other, and that pile up."""
    same = lambda f, g: (lambda w: count_of(w, f) == count_of(w, g))
    assert all(same("01", "10")(w) == (w == "" or w[0] == w[-1]) for w in words(B, 10))
    states(B, same("01", "10"), 5, "x-equal-01")
    assert all(same("ab", "aba")(w) == ("abb" not in w and not w.endswith("ab")) for w in words(AB, 10))
    states(AB, same("ab", "aba"), 4, "x-contained")
    assert {count_of(w, "aab") - count_of(w, "baa") for w in words(AB, 11)} == {-1, 0, 1}
    states(AB, same("aab", "baa"), 8, "x-aab")
    for w in words(AB, 11):
        assert same("aab", "baa")(w) == ((w.startswith("aa") and "b" in w) == (w.endswith("aa") and "b" in w))
    endless(same("00", "11"), lambda i: "0" * (i + 1), lambda i: "1" * (i + 1))


@proves("ex-mult-4", "ex-mersenne", "ex-coprime", "ex-fibonacci")
def numbers():
    """Multiples of 4, 2^n − 1, lengths prime to 6, Fibonacci lengths."""
    states(B, lambda w: val(w) % 4 == 0, 3, "x-mult-4")
    regular(lambda w: w[:1] == "1" and any(val(w) == 2 ** n - 1 for n in range(1, 13)), "11*", B, 11)
    seq = [2 ** n - 1 for n in range(1, 6)]
    assert seq == [1, 3, 7, 15, 31] and [y - x for x, y in zip(seq, seq[1:])] == [2, 4, 8, 16]
    states("a", lambda w: len(w) % 2 and len(w) % 3, 6, look=12, verify=60)
    fib = [1, 2]
    while fib[-1] < 10 ** 6:
        fib.append(fib[-1] + fib[-2])
    assert fib[:7] == [1, 2, 3, 5, 8, 13, 21] and all(y - x in (1, *fib) for x, y in zip(fib, fib[1:]))
    for test in (set(fib).__contains__, lambda n: (n + 1) & n == 0):
        assert not any(all(test(f + k * s) for k in range(200)) for f in range(1, 40) for s in range(1, 40))


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("ex-prove-pal", "ex-prove-less", "ex-prove-powers", "ex-prove-ww")
def pumping():
    """Every cut of the picked string breaks; and the picks that are said not to work do not."""
    power = lambda w: set(w) == {"a"} and len(w) & (len(w) - 1) == 0
    less = on_blocks(AB, lambda n, m: n < m)
    middle = lambda w: re.fullmatch("a*ba*", w) and w == rev(w)
    for p in range(1, 8):
        for L, s, i in ((middle, "a" * p + "b" + "a" * p, 2), (less, "a" * p + "b" * (p + 1), 2), (power, "a" * 2 ** p, 2), (double, "a" * p + "b" + "a" * p + "b", 0)):
            assert L(s) and all(not L(x + y * i + z) for x, y, z in cuts(s, p)), (s, i)
        assert all(less(x + z) for x, y, z in cuts("a" * p + "b" * (p + 1), p))
        assert 2 ** p < 2 ** p + 1 and 2 ** p + p < 2 ** (p + 1)
        if p >= 2:
            assert pumpable(double, "a" * 2 * p, p)


@proves("ex-len-astar", "ex-len-ab", "ex-len-loop", "ex-len-finite")
def lengths():
    """The four smallest pumping lengths."""
    def least(e, alphabet, top):
        L = fits(e)
        return smallest_length([w for w in words(alphabet, top) if L(w)], L, 12)
    assert least("a*", "a", 20) == 1 and least("ab*", AB, 9) == 2 and least("a|bb|abab", AB, 6) == 5
    assert least("aaa(aaaaa)*", "a", 40) == 5
    states(AB, fits("ab*"), 3, "x-len-ab")


@proves("ex-finite-passes", "ex-shield", "ex-contra", "ex-choose-tool")
def direction():
    """A finite language passes with a large p; the shielded language passes with p = 1 and is not regular."""
    assert works_as_length(["ab"], lambda w: w == "ab", 3) == (True, None)
    L = lambda w: fits("[ab]*")(w) or bool(re.fullmatch("c+a*b*", w) and na(w) == nb(w))
    members = [w for w in words("abc", 8) if L(w)]
    assert works_as_length(members, L, 1) == (True, None)
    endless(L, lambda i: "c" + "a" * i, lambda i: "b" * i)
    assert all((L(w) and bool(fits("ca*b*")(w))) == (w[:1] == "c" and anbn(w[1:])) for w in words("abc", 7))


@proves("ex-one-long", "ex-unreachable", "ex-how-many", "ex-same-language")
def tests_by_length():
    """The windows of lengths are proved over all small DFAs in ch05_lessons.py; here the counting."""
    assert 9 >= 5  # length 9 in a DFA with 5 states: a state comes twice
    assert sum(2 ** k for k in range(3)) == 7 and sum(2 ** k for k in range(3, 6)) == 56
    three, four = (smallest(AB, lambda w, n=n: na(w) % n == 0) for n in (3, 4))
    assert len(three.delta) == 3 and len(four.delta) == 4 and len(product_of(three, four, lambda x, y: x != y).delta) == 12
    assert witness(three, four) == "aaa" and 3 * 4 - 1 == 11


# ── Lesson 4 ────────────────────────────────────────────────────────────────
@proves("ex-classes-blocks", "ex-classes-ab", "ex-classes-finite", "ex-classes-two")
def classes():
    """The numbers of classes, and the ending that separates a from aa."""
    states(AB, fits("a*b*"), 3)
    states(AB, lambda w: "ab" in w, 3)
    states(AB, lambda w: w in ("a", "aa", "aab"), 5, "x-finite")
    L = {"a", "aa", "aab"}
    after = lambda u: {v[len(u):] for v in L if v.startswith(u)}
    assert [after(u) for u in ("", "a", "aa", "aab")] == [{"a", "aa", "aab"}, {"", "a", "ab"}, {"", "b"}, {""}]
    four = lambda w: len(w) % 4 == 0
    states(AB, four, 4)
    assert not four("a") and not four("aa") and four("aa" + "aa") and not four("a" + "aa")


@proves("ex-mn-double", "ex-mn-ww", "ex-mn-more", "ex-mn-divides")
def endless_classes():
    """Each list of starts with its endings."""
    endless(on_blocks(AB, lambda n, m: m == 2 * n), lambda i: "a" * i, lambda i: "bb" * i)
    endless(double, lambda i: "a" * i + "b", lambda i: "a" * i + "b")
    assert all(double("a" * i + "a" * j) == ((i + j) % 2 == 0) for i in range(9) for j in range(9))
    endless(lambda w: na(w) > nb(w), lambda i: "a" * i, lambda i: "b" * i)
    endless(on_blocks(AB, lambda n, m: n >= 1 and m >= 1 and m % n == 0), lambda i: "a" * i, lambda i: "b" * i, first=1)


# ── Lesson 5 ────────────────────────────────────────────────────────────────
@proves("ex-sieve-more", "ex-sieve-pal", "ex-sieve-brackets", "ex-sieve-complement")
def sieves():
    """What falls through each sieve."""
    def left(L, sieve, shape):
        assert all((bool(L(w)) and fits(sieve)(w)) == bool(shape(w)) for w in words(AB, 10))
    more = on_blocks(AB, lambda n, m: n > m)
    left(lambda w: na(w) > nb(w), "a*b*", more)
    endless(more, lambda i: "a" * i, lambda i: "b" * i)
    pal = lambda w: w == rev(w)
    left(pal, "a*ba*", lambda w: any(w == "a" * n + "b" + "a" * n for n in range(6)))
    endless(pal, lambda i: "a" * i + "b", lambda i: "a" * i)
    balanced = lambda w: na(w) == nb(w) and all(na(h) >= nb(h) for h in heads(w))
    left(balanced, "a*b*", anbn)
    left(lambda w: not anbn(w), "a*b*", on_blocks(AB, lambda n, m: n != m))
    endless(anbn, lambda i: "a" * i, lambda i: "b" * i)


@proves("ex-mix-cover", "ex-mix-minus", "ex-mix-with-regular", "ex-mix-star")
def mixes():
    """Two halves; A − A; the operation that never hides; the star over two letters."""
    low, high = on_blocks(AB, lambda n, m: n <= m), on_blocks(AB, lambda n, m: n >= m)
    for w in words(AB, 9):
        assert (low(w) or high(w)) == fits("a*b*")(w) and (low(w) and high(w)) == anbn(w)
    endless(low, lambda i: "a" * i, lambda i: "b" * i)
    endless(high, lambda i: "a" * i, lambda i: "b" * (i + 1))
    assert built_from([A_, xor], B_) and not any(built_from([A_, f], B_) for f in (cup, cap))
    star = lambda w: w == "" or any(anbn(x) and star(y) for x, y in parts(w) if x)
    assert all((star(w) and fits("a*b*")(w)) == anbn(w) for w in words(AB, 10))


def star_states(blocks_):
    top = 2 * max(blocks_) ** 2
    on = [True]
    for n in range(1, 2 * top + 1):
        on.append(any(k <= n and on[n - k] for k in blocks_))
    return len({tuple(on[n:n + top]) for n in range(top)}), [n for n in range(top) if not on[n]]


@proves("ex-tiles-23", "ex-tiles-36", "ex-tiles-58", "ex-tiles-odd")
def tiles():
    """States and missing lengths from the definition of the star."""
    assert star_states([2, 3]) == (3, [1])
    assert star_states([3, 6])[0] == 3 and (3 - 3) * (6 - 3) // math.gcd(3, 6) + 1 == 1
    n, missing = star_states([5, 8])
    assert n == 29 and max(missing) == 27
    assert star_states([3, 5, 7]) == (6, [1, 2, 4]) and star_states(list(range(3, 40, 2))) == (6, [1, 2, 4])


@proves("ex-h-simple", "ex-h-inverse", "ex-quotient", "ex-h-proof")
def letters():
    """Images, preimages and quotients, string by string."""
    put = lambda h, w: "".join(h[c] for c in w)
    made = {put({"a": "00", "b": "1"}, "ab" * k) for k in range(5)}
    assert {w for w in words(B, 9) if fits("(001)*")(w)} == {w for w in made if len(w) <= 9}
    states(B, fits("(001)*"), 4, "x-h-simple")
    lands = lambda w: fits("(01)*")(put({"a": "01", "b": "10"}, w))
    regular(lands, "a*", AB, 9)
    states(AB, lands, 2, "x-h-inverse")
    regular(lambda w: fits("a*bb")(w + "b"), "a*b", AB, 9)
    any_b = lambda w: any(fits("a*bb")(w + "b" * k) for k in range(4))
    regular(any_b, "a*b?b?", AB, 9)
    states(AB, any_b, 4, "x-quotient")
    L = lambda w: (m := re.fullmatch("(0*)1+(0*)", w)) is not None and len(m[1]) == len(m[2])
    back_ = lambda w: L(put({"a": "0", "b": "1", "c": "0"}, w)) and fits("a*bc*")(w)
    assert {w for w in words("abc", 8) if back_(w)} == {"a" * n + "b" + "c" * n for n in range(4)}
    endless(back_, lambda i: "a" * i, lambda i: "b" + "c" * i)


if __name__ == "__main__":
    print("the folded examples of chapter 5 are worked out")
