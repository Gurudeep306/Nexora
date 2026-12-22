"""Chapter 5: every trick is right where it says it works, and wrong where it says it fails."""
import itertools
import math
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib05 import (blocks, classes, count_of, cuts, is_prime, is_square, not_regular, on_blocks, pumpable,
                    regular, rev, smallest_length, survives, works_as_length)
from _tricks import finish, proves
from toclib import bank, smallest, words

AB, B = "ab", "01"
size = lambda alphabet, rule, **k: len(smallest(alphabet, rule, **k).delta)
anbn = on_blocks(AB, lambda n, m: n == m)
double = lambda w: len(w) % 2 == 0 and w[:len(w) // 2] == w[len(w) // 2:]
pal = lambda w: w == rev(w)
heads = lambda w: [w[:i] for i in range(len(w) + 1)]
splits = lambda w: [(w[:i], w[i:]) for i in range(len(w) + 1)]
val = lambda w: int(w or "0", 2)


def hard_anbn():
    not_regular(anbn, lambda i: "a" * i, lambda i, j: "b" * i)


def fails(claim):
    """The claim breaks its own check."""
    try:
        claim()
    except AssertionError:
        return True
    return False


def not_regular_lengths(test, top=4000, tries=30):
    """No start below `tries` and step below `tries` stay in the set up to `top`: one-letter languages
    with an endless regular part would have such a pair."""
    for f in range(tries):
        for s in range(1, tries):
            assert not all(test(n) for n in range(f, top, s)), (f, s)


def key(pyq, answer):
    assert bank([pyq])[pyq]["answer"] == answer, (pyq, bank([pyq])[pyq]["answer"])


# Which facts follow from closure alone. A language is a set of points; "regular" sets are
# the ones that can be written from the regular ones with union, intersection and complement.
def forced(given, wanted, condition=lambda *s: True, points=3):
    """Is `wanted` a Boolean combination of the `given` sets, the same one for every choice?
    True when wanted never differs on two points that no given set tells apart."""
    sets = list(itertools.product((0, 1), repeat=points))
    ok = True
    for a in sets:
        for b in sets:
            if not condition(a, b):
                continue
            seen = {}
            for i in range(points):
                sign = tuple(g(a, b)[i] for g in given)
                ok &= seen.setdefault(sign, wanted(a, b)[i]) == wanted(a, b)[i]
    return ok


A_, B_ = (lambda a, b: a), (lambda a, b: b)
union = lambda a, b: tuple(x | y for x, y in zip(a, b))
meet = lambda a, b: tuple(x & y for x, y in zip(a, b))
minus = lambda a, b: tuple(x & (1 - y) for x, y in zip(a, b))
apart = lambda a, b: not any(meet(a, b))


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves("trick-single", "cse-2020-cs-8", "cse-2007-cs-7", "cse-1998-a-41", "cse-1992-b-16", "it-2006-cs-30")
def single_strings():
    """a^n b^n is a subset of a*b* and a union of single strings, and not regular; finite sets are regular;
    the empty set is a regular subset of everything; an infinite regular subset need not exist."""
    hard_anbn()
    members = [w for w in words(AB, 10) if anbn(w)]
    assert all(re.fullmatch("a*b*", w) for w in members)
    for w0 in members[:5]:
        regular(lambda w: w == w0, w0, AB, 9)
    # infinite intersection: every step removes one string, what is left in the end is the complement
    not_regular(lambda w: not anbn(w), lambda i: "a" * i, lambda i, j: "b" * i)
    for some in itertools.combinations(members[:5], 3):  # finite subsets of a hard language
        regular(lambda w: w in some, "|".join(some), AB, 8)
    # primes: m! + 2 .. m! + m are composite, so no step s and start f keep f + ks prime
    not_regular_lengths(is_prime)
    # {a^(n²)}: any infinite subset has growing gaps, because neighbours are at least 2n + 1 apart
    squares = [n * n for n in range(60)]
    assert all(y - x >= 2 * math.isqrt(x) + 1 for i, x in enumerate(squares) for y in squares[i + 1:])
    key("cse-2020-cs-8", "D"), key("cse-2007-cs-7", "B"), key("cse-1998-a-41", "B"), key("it-2006-cs-30", "C")
    # finite L1: L2 = (L1 ∪ L2) − (L1 − L2), and L1 − L2 is finite
    assert all(minus(union(a, b), minus(a, b)) == b for a in itertools.product((0, 1), repeat=3) for b in itertools.product((0, 1), repeat=3))


@proves("cse-2021-2-cs-36")
def subsets_of_an_infinite_set():
    """An infinite regular language holds xy^iz for all i, all different: one subset for every set of
    numbers, so uncountably many. A finite language has finitely many subsets, all finite."""
    for i in range(1, 12):
        assert len({"ab" + "ab" * k for k in range(i)}) == i
    few = ["a", "ab", "bb"]
    for r in range(4):
        for some in itertools.combinations(few, r):
            size(AB, lambda w: w in some)
    key("cse-2021-2-cs-36", "C")


@proves("trick-plug", "cse-1999-b-54-a", "cse-1994-b-41-b", "cse-2026-1-cs-41", "cse-2024-1-cs-13")
def extreme_sets():
    """With Σ* or ∅ as the known part the other part is free. If the parts do not meet, or the known part is
    finite, the unknown part is a combination of regular languages."""
    hard_anbn()
    assert all(re.fullmatch("a*b*", w) for w in words(AB, 10) if anbn(w))  # so a*b* hides it
    assert not forced([A_, union], B_) and not forced([A_, meet], B_) and not forced([A_, minus], B_)
    assert forced([A_, union], B_, apart)
    # 2026: L1 ∩ L2 and L2 given
    assert not forced([meet, B_], A_) and not forced([meet, B_], union)
    # look-alike: L1 ∪ L2 and L2 given. With ∅ the union is L1 itself, with Σ* it says nothing about L1
    assert not forced([union, B_], A_)
    assert forced([union, B_], A_, lambda a, b: not any(b))
    # 2024: A breaks at L1 = ∅, L2 = Σ*, and B at L1 = Σ*
    a, full = (0, 0, 0), (1, 1, 1)
    assert not any(minus(a, full)) and a != full
    # finite L1: L3 = (L1 ∪ L3) − (L1 − L3)
    assert forced([union, minus], B_)
    key("cse-2026-1-cs-41", "C"), key("cse-2024-1-cs-13", "C;D")


@proves("trick-complement")
def complement():
    """Regular exactly when the complement is. Not so for context-free: the strings that are not ww have a
    grammar, ww has none (every cut of a^p b^p a^p b^p breaks)."""
    not_regular_lengths(is_prime)
    # not ww: odd length, or two odd halves with different middle letters
    def grammar(w):
        if len(w) % 2:
            return True
        return any(x[len(x) // 2] != y[len(y) // 2] for x, y in splits(w) if len(x) % 2 and len(y) % 2)
    for w in words(AB, 12):
        assert grammar(w) == (not double(w))
    for p in range(2, 5):
        s = "a" * p + "b" * p + "a" * p + "b" * p
        for i in range(len(s)):
            for j in range(i, min(len(s), i + p) + 1):
                for k in range(j, min(len(s), i + p) + 1):
                    for l in range(k, min(len(s), i + p) + 1):
                        if (j - i) + (l - k):
                            assert not all(double(s[:i] + s[i:j] * n + s[j:k] + s[k:l] * n + s[l:]) for n in (0, 2))


@proves("trick-twice", "it-2006-cs-80", "it-2006-cs-81", "cse-2019-cs-7", "cse-1997-b-66")
def repeated_parts():
    """ww from a*b is not regular, w with ww in L is; prefixes, suffixes and halves are regular; the outer
    thirds of a*bc* are not; over one letter doubling is harmless; the prefix DFA keeps its dead state."""
    not_regular(lambda w: double(w) and re.fullmatch("a*b", w[:len(w) // 2]), lambda i: "a" * i + "b", lambda i, j: "a" * i + "b")
    not_regular(lambda w: len(w) % 2 == 0 and pal(w) and re.fullmatch("a*b", w[:len(w) // 2]), lambda i: "a" * i + "b", lambda i, j: "b" + "a" * i)
    sources = ["a*b", "(ab)*", "a*ba", "(a|bb)*", "aab|ba"]
    for x in sources:
        L = lambda w: re.fullmatch(x, w) is not None
        size(AB, lambda w: L(w + w))
        size(AB, lambda w: any(L(w + v) for v in words(AB, 4)))
        size(AB, lambda w: any(L(v + w) for v in words(AB, 4)))
        size(AB, lambda w: any(L(w + v) for v in words(AB, len(w), len(w))), look=4, verify=6)
        size(AB, lambda w: any(L(p) and L(rev(q)) for p, q in splits(w)))
    outer = lambda w: len(w) % 2 == 0 and any(re.fullmatch("a*bc*", w[:len(w) // 2] + v + w[len(w) // 2:]) for v in words("abc", len(w) // 2, len(w) // 2))
    got = {w for w in words("abc", 8) if re.fullmatch("a*c*", w) and outer(w)}
    assert got == {"a" * n + "c" * n for n in range(1, 5)}
    not_regular(on_blocks("ac", lambda n, m: n == m > 0), lambda i: "a" * (i + 1), lambda i, j: "c" * (i + 1))
    # 81: the other choices
    regular(lambda w: double(w) and re.fullmatch("(ab)*", w[:len(w) // 2]), "(abab)*", AB, 12)
    regular(lambda w: w in ("", "aa", "abab", "babbab"), "|aa|abab|babbab", AB, 8)
    not_regular(lambda w: double(w), lambda i: "a" * i + "b", lambda i, j: "a" * i + "b")
    # 2019 over one letter: lengths f + ks doubled are 2f + 2ks
    for f, s in itertools.product(range(4), range(1, 5)):
        assert {2 * n for n in range(f, 60, s)} == set(range(2 * f, 120, 2 * s))
    # 1997: prefixes of {ab}, and what goes wrong with every state accepting
    pre = [w for w in words(AB, 5) if any(w + z == "ab" for z in words(AB, 2))]
    assert pre == ["", "a", "ab"] and size(AB, lambda w: w in pre) == 4
    key("it-2006-cs-80", "B"), key("it-2006-cs-81", "A"), key("cse-2019-cs-7", "B")


@proves("trick-sigma", "cse-2011-cs-24")
def everything_for_p():
    """P = Σ* turns the options into Q, its complement, ∅ and its complement. P ∪ Q is P when Q ⊆ P.
    With a finite P every subset of P is finite."""
    hard_anbn()
    not_regular(lambda w: not anbn(w), lambda i: "a" * i, lambda i, j: "b" * i)
    inside = lambda a, b: all(x >= y for x, y in zip(a, b))  # b ⊆ a
    assert forced([A_], union, inside) and not forced([A_], meet, inside) and not forced([A_], minus, inside)
    key("cse-2011-cs-24", "C")


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("trick-limit", "it-2005-cs-6", "cse-1991-a-3-xiv")
def limits():
    """All exponents bounded: finite. One free pair left: not regular."""
    for top in (1, 2, 3):
        same = on_blocks("abc", lambda n, m, k: n == m == k <= top)
        assert max(len(w) for w in words("abc", 10) if same(w)) == 3 * top
    not_regular(on_blocks("abc", lambda n, m, k: n <= 10 and m == k), lambda i: "b" * i, lambda i, j: "c" * i)
    key("it-2005-cs-6", "A"), key("cse-1991-a-3-xiv", ["D"])


@proves("trick-underline", "cse-2008-cs-53", "cse-2001-a-4", "cse-1996-a-10", "cse-2014-1-cs-15", "cse-2025-2-cs-42", "cse-1995-a-49", "it-2008-it-35", "cse-2001-a-31")
def linked_exponents():
    """Two free counts compared: not regular. One symbol, a remainder, or a limit: regular after all."""
    hard_anbn()
    not_regular(lambda w: any(w == "a" * n + "b" * m + "a" * n for n in range(len(w) + 1) for m in range(1, len(w) + 1)), lambda i: "a" * i + "b", lambda i, j: "a" * i)
    not_regular(on_blocks("abc", lambda n, m, k: n == k), lambda i: "a" * i, lambda i, j: "c" * i)
    regular(lambda w: any(w == "a" * n + "a" * n for n in range(9)), "(aa)*", "a", 14)
    regular(on_blocks(AB, lambda n, m: (n + m) % 2 == 0), "(aa)*(bb)*|a(aa)*b(bb)*", AB, 10)
    # 2008
    regular(on_blocks(AB, lambda n, m: m % 2 == 0), "a*(bb)*", AB, 10)
    not_regular(on_blocks(AB, lambda n, m: n == 2 * m), lambda i: "aa" * i, lambda i, j: "b" * i)
    not_regular(on_blocks(AB, lambda n, m: n != m), lambda i: "a" * i, lambda i, j: "b" * i)
    regular(on_blocks(AB, lambda n, m: (n - m) % 2 == 0), "(aa)*(bb)*|a(aa)*b(bb)*", AB, 10)
    # 2001 A.4
    not_regular(lambda w: (m := re.fullmatch("(0+)(1+)(0+)", w)) and len(m[3]) == len(m[1]) + len(m[2]), lambda i: "0" * (i + 1) + "1", lambda i, j: "0" * (i + 2))
    regular(lambda w: any(len(w) == 2 * (m + n) for m in range(1, 9) for n in range(1, 9)), "0000(00)*", "0", 14)
    # 1996
    for rule in (lambda w: w.count("a") == w.count("b"), lambda w: w.count("a") > w.count("b")):
        not_regular(rule, lambda i: "a" * i, lambda i, j: "b" * i)
    few = lambda k: (lambda w: w.count("b") <= k and w.count("a") > w.count("b"))
    for k in (0, 1):
        size(AB, few(k), look=6, verify=9)
    # at most 5 b's and more a's: counting both only up to 6 decides it
    assert all((b <= 5 and a > b) == (b <= 5 and min(a, 6) > b) for a in range(40) for b in range(40))
    # 2014: a remainder is regular, the same k twice is not
    assert size(AB, lambda w: w.count("b") % 3 == 1) == 3
    not_regular(on_blocks(AB, lambda n, m: n == 3 * m + 1), lambda i: "a" * (3 * i + 1), lambda i, j: "b" * i)
    # 2025
    assert [w for w in words(AB, 9) if any(w == "a" * m + "b" * n + "c" * (m - n) for m in range(9) for n in range(m + 1))] == ["a" * n + "b" * n for n in range(5)]
    assert max(len(w) for w in words(AB, 9) if w.count("a") == w.count("b") <= 3) == 6
    # 1995, IT 2008, 2001 A.31
    assert size(B, lambda w: w.count("0") % 2 == 0 and w.count("1") % 2 == 0) == 4
    not_regular(pal, lambda i: "a" * i + "b", lambda i, j: "a" * i)
    regular(pal, "a*", "a", 14)
    settled = lambda w: len(w) in (0, 1, 4, 9) or len(w) >= 16
    assert size("a", settled, look=20, verify=60) == 17
    not_regular_lengths(is_square)
    options = {"A": {1, 2}, "B": {2, 3, 4}, "C": {3, 4}, "D": {3}}
    assert [o for o, s in options.items() if 3 in s and 4 not in s] == ["D"]
    options = {"A": {2, 3}, "B": {1, 2}, "C": {3}, "D": {2}}
    assert [o for o, s in options.items() if not s & {1, 3}] == ["D"]
    for q, a in {"cse-2008-cs-53": "A", "cse-2001-a-4": "A", "cse-1996-a-10": "D", "cse-2014-1-cs-15": "C", "cse-2025-2-cs-42": "A;C", "cse-1995-a-49": "C", "it-2008-it-35": "D", "cse-2001-a-31": "D"}.items():
        key(q, a)


@proves("trick-long-run", "cse-2006-cs-29")
def long_runs():
    """After 0^1000 the end condition needs 996 ones; the prefix band is dead after 000; remainders are
    repaired by a few symbols and are regular."""
    d = lambda w: w.count("0") - w.count("1")
    end = lambda w: abs(d(w)) <= 4
    assert next(k for k in range(2000) if end("0" * 1000 + "1" * k)) == 996
    not_regular(end, lambda i: "0" * (9 * i), lambda i, j: "1" * (9 * i))
    band = lambda w: all(abs(d(h)) <= 2 for h in heads(w))
    assert not band("000") and band("00") and size(B, band) == 6
    assert size(B, lambda w: d(w) % 3 == 0) == 3
    assert max(n for n in range(100, 1000) if is_prime(n)) == 997
    small = lambda w: w.count("0") % 7 == 0 and w.count("1") % 5 == 0
    assert any(small("0" * 1000 + "0" * k) for k in range(7))
    key("cse-2006-cs-29", "C")


@proves("trick-where-x", "cse-2007-cs-31", "cse-2015-2-cs-51", "cse-2022-cs-37", "cse-2025-1-cs-34")
def free_part():
    """w x w^R is only 'first = last, length >= 3'. With x outside, missing, restricted, or w not
    reversed it is not regular."""
    parts = lambda w: [(w[:i], w[i:j], w[j:]) for i in range(1, len(w)) for j in range(i, len(w))]
    mid = lambda w: any(x and z == rev(u) for u, x, z in parts(w))
    regular(mid, "a[ab]+a|b[ab]+b", AB, 10)
    same = lambda w: any(x and z == u for u, x, z in parts(w))
    assert same("abbab") and "abbab"[0] != "abbab"[-1]
    border = lambda w: same(w) and re.fullmatch("ab+ab+", w)  # cut with ab+ab+: the border must be ab^n
    assert all(bool(border("a" + "b" * m + "a" + "b" * n)) == (m > n) for m in range(1, 7) for n in range(1, 7))
    not_regular(border, lambda i: "a" + "b" * (i + 1), lambda i, j: "a" + "b" * (i + 1))
    front = lambda w: any(pal(w[:k]) for k in range(2, len(w), 2))  # w w^R x
    not_regular(front, lambda i: "ab" * (i + 1), lambda i, j: "ba" * (i + 1) + "b")
    assert all(front(w) == any(x and x_ == rev(u) for k in range(1, len(w)) for u, x_, x in [(w[:k], w[k:2 * k], w[2 * k:])]) for w in words(AB, 8))
    even = lambda w: len(w) % 2 == 0 and pal(w)
    not_regular(even, lambda i: "a" * i + "b", lambda i, j: "b" + "a" * i)
    one = lambda w: any(w == "a" * n + "a" * k + "a" * n for n in range(1, 9) for k in range(1, 9))
    regular(one, "aaa+", "a", 9)
    # 2022
    regular(lambda w: any(w[:n] == "a" * n and w[len(w) - n:] == "a" * n and 2 * n <= len(w) for n in range(len(w) + 1)), "[ab]*", AB, 9)
    ends = lambda w: any(w == "a" * n + "b" * k + "a" * n for n in range(len(w) + 1) for k in range(1, len(w) + 1))
    not_regular(ends, lambda i: "a" * i + "b", lambda i, j: "a" * i)
    # 2025: one-letter α
    regular(lambda w: any(x and u == z and set(u) == {"a"} for u, x, z in parts(w)), "a[ab]+a", AB, 10)
    key("cse-2007-cs-31", "C"), key("cse-2015-2-cs-51", "A"), key("cse-2022-cs-37", "A,B,C"), key("cse-2025-1-cs-34", "C")


@proves("trick-in-a-row", "cse-2014-2-cs-36")
def taking_turns():
    """No two in a row in both directions: the difference is at most 1. 0 and 01 break the 'only if'."""
    places = lambda w, f: [i for i in range(len(w)) if w.startswith(f, i)]
    def twice_without(f, g):
        return any(len(places(w, f)) >= 2 and not places(w, g) for w in words(B, 9))
    for f, g in (("01", "10"), ("110", "011")):
        assert not twice_without(f, g) and not twice_without(g, f)
        assert all(abs(count_of(w, f) - count_of(w, g)) <= 1 for w in words(B, 11))
        size(B, lambda w: count_of(w, f) == count_of(w, g))
    assert twice_without("000", "111") and count_of("0000", "000") == 2
    not_regular(lambda w: count_of(w, "000") >= count_of(w, "111"), lambda i: "000" + "0" * i, lambda i, j: "111" + "1" * (i + 1))
    not_regular(lambda w: count_of(w, "000") == count_of(w, "111"), lambda i: "000" + "0" * i, lambda i, j: "111" + "1" * i)
    assert twice_without("0", "01")
    regular(lambda w: count_of(w, "0") == count_of(w, "01"), "(1|01)*", B, 11)
    assert all(count_of(w, "0") >= count_of(w, "01") for w in words(B, 11))
    key("cse-2014-2-cs-36", "A")


@proves("trick-gaps", "cse-1998-a-10")
def gaps():
    """Growing gaps in unary: no fixed step. Squares under a star give a*. Powers of 3 are 10* in base 3,
    and in binary no cut of a long one survives pumping."""
    not_regular_lengths(lambda n: any(k * (k + 1) == n for k in range(70)))
    assert [k * (k + 1) for k in range(5)] == [0, 2, 6, 12, 20]
    assert is_square(1)  # so a itself is in the set, and its star is a*
    regular(lambda w: w[:1] == "1" and bin(val(w)).count("1") == 1, "10*", B, 11)
    powers = {3 ** k for k in range(400)}
    for p in range(1, 13):
        s = next(bin(3 ** k)[2:] for k in range(400) if len(bin(3 ** k)) > 3 * p + 20)
        assert pumpable(lambda w: w[:1] == "1" and val(w) in powers, s, p, up_to=4) is None
    to3 = lambda n: "" if n == 0 else to3(n // 3) + str(n % 3)
    assert all(re.fullmatch("10*", to3(3 ** k)) for k in range(30))
    not_regular(lambda w: w.count("0") == w.count("1"), lambda i: "0" * i, lambda i, j: "1" * i)
    not_regular(lambda w: any(w == "1" * n + "0" + "1" * n for n in range(1, 30)), lambda i: "1" * (i + 1) + "0", lambda i, j: "1" * (i + 1))
    key("cse-1998-a-10", "A")


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("trick-direction")
def which_way():
    """Down for n > m and n >= m, up for n < m. Down keeps a^p b^(p+1) inside."""
    for p in range(1, 9):
        for rule, s, good, bad in ((lambda n, m: n > m, "a" * (p + 1) + "b" * p, 0, 2), (lambda n, m: n >= m, "a" * p + "b" * p, 0, 2), (lambda n, m: n < m, "a" * p + "b" * (p + 1), 2, 0)):
            L = on_blocks(AB, rule)
            assert L(s) and all(not L(x + y * good + z) and L(x + y * bad + z) for x, y, z in cuts(s, p))


@proves("trick-largest", "cse-2019-cs-15")
def largest_option():
    """Every number above a pumping length is one. The smallest is not the largest option."""
    def unary(parts):
        strings = [c * n for c, f, s in parts for n in range(f, f + 5 * s + 30, s)]
        at = {c: (f, s) for c, f, s in parts}
        return strings, lambda w: len(set(w)) == 1 and len(w) >= at[w[0]][0] and (len(w) - at[w[0]][0]) % at[w[0]][1] == 0
    for parts, works, least in (([("a", 4, 2)], {5, 6, 9}, 5), ([("a", 1, 5)], {7}, 5), ([("a", 2, 3), ("b", 10, 12)], {24}, 12)):
        strings, member = unary(parts)
        assert smallest_length(strings, member, 30) == least
        assert all(works_as_length(strings, member, p)[0] == (p >= least) for p in range(1, 27))
        assert all(p >= least for p in works)
    key("cse-2019-cs-15", "D")


@proves("trick-one-way", "it-2005-cs-40")
def one_way():
    """This language passes both lemmas and is not even context-free; finite languages pass too."""
    def tricky(w):
        b = blocks(w, "abcd")
        return b is not None and (b[0] != 1 or b[1] == b[2] == b[3])
    members = [w for w in words("abcd", 7) if tricky(w)]
    # the cut lies in the first two symbols, so it is also a legal cut of the context-free lemma
    assert all(pumpable(tricky, w, 2) for w in members if len(w) >= 2)
    not_regular(tricky, lambda i: "a" + "b" * i, lambda i, j: "c" * i + "d" * i)
    # cut with ab*c*d* it is a b^n c^n d^n: every cut of the context-free lemma breaks
    triple = lambda w: (b := blocks(w, "abcd")) is not None and b[0] == 1 and b[1] == b[2] == b[3]
    for p in (2, 3, 4):
        s = "a" + "b" * p + "c" * p + "d" * p
        for i in range(len(s)):
            for j in range(i, min(len(s), i + p) + 1):
                for k in range(j, min(len(s), i + p) + 1):
                    for l in range(k, min(len(s), i + p) + 1):
                        if (j - i) + (l - k):
                            assert not triple(s[:i] + s[j:k] + s[l:])
    assert works_as_length(["ab", "abb"], lambda w: w in ("ab", "abb"), 4) == (True, None)
    key("it-2005-cs-40", "D")


@proves("trick-cross-out")
def useless_states():
    """A symbol loop on a useful state gives endlessly many strings (all small DFAs: ch05_lessons.py).
    A loop that reads only ε gives none."""
    eps = {("s", ""): {"t"}, ("t", ""): {"s"}, ("t", "a"): {"f"}}
    def accepts(w):
        seen, todo = {("s", 0)}, [("s", 0)]
        while todo:
            q, i = todo.pop()
            steps = [(t, i) for t in eps.get((q, ""), ())] + [(t, i + 1) for t in eps.get((q, w[i:i + 1] or "-"), ())]
            for n in steps:
                if n not in seen:
                    seen.add(n)
                    todo.append(n)
        return ("f", len(w)) in seen
    assert [w for w in words(AB, 8) if accepts(w)] == ["a"]


# ── Lesson 4 ────────────────────────────────────────────────────────────────
@proves("trick-endings", "it-2006-cs-29")
def lists_of_endings():
    """Different lists of endings are the classes. The shortest ending alone is not enough."""
    def lists(L):
        return {frozenset(z for z in words(AB, 4) if u + z in L) for u in words(AB, 5)}
    for L in (["aa", "ba"], ["ab", "bb", "bab"], ["ab", "ba"], ["a", "aab", "bb"]):
        assert len(lists(L)) == size(AB, lambda w: w in L)
    assert len(lists(["aa", "ba"])) == 4
    L = ["ab", "bb", "bab"]
    after = lambda u: [z for z in words(AB, 4) if u + z in L]
    assert after("a") == ["b"] and after("b") == ["b", "ab"]
    even = lambda w: w.count("a") % 2 == 0
    assert size(AB, even) == 2 and even("") and even("b") and not even("ab")
    # S → aS | bS | aA, A → aB | bB, B → a | b: 3 variables, 8 classes
    assert size(AB, lambda w: len(w) >= 3 and w[-3] == "a") == 8
    key("it-2006-cs-29", "A")


@proves("trick-mn")
def complete_the_shorter():
    """The ending of the shorter start separates; the ending of the longer one completes both for n <= m."""
    hard_anbn()
    L = on_blocks(AB, lambda n, m: n <= m)
    not_regular(L, lambda i: "a" * i, lambda i, j: "b" * i)
    assert fails(lambda: not_regular(L, lambda i: "a" * i, lambda i, j: "b" * j))


# ── Lesson 5 ────────────────────────────────────────────────────────────────
@proves("trick-sieve")
def sieves():
    """a*b* leaves two free counts, (ab)* leaves a regular language."""
    na, nb = (lambda w: w.count("a")), (lambda w: w.count("b"))
    cut = lambda w: na(w) < nb(w) and re.fullmatch("a*b*", w)
    assert all(bool(cut(w)) == bool(on_blocks(AB, lambda n, m: n < m)(w)) for w in words(AB, 10))
    not_regular(cut, lambda i: "a" * i, lambda i, j: "b" * (i + 1))
    regular(lambda w: na(w) == nb(w) and re.fullmatch("(ab)*", w), "(ab)*", AB, 10)
    not_regular(lambda w: na(w) == nb(w), lambda i: "a" * i, lambda i, j: "b" * i)


@proves("trick-pair")
def a_and_its_complement():
    """Union everything, intersection empty. With A ⊆ B nothing is gained."""
    for a in itertools.product((0, 1), repeat=4):
        c = tuple(1 - x for x in a)
        assert all(union(a, c)) and not any(meet(a, c)) and not any(minus(a, a))
        for b in itertools.product((0, 1), repeat=4):
            if meet(a, b) == a:
                assert union(a, b) == b


@proves("trick-frobenius")
def longest_gap():
    """xy − x − y without a common divisor; for 4 and 6 the formula names a length that can be made."""
    makes = lambda x, y, n: any((n - x * k) % y == 0 for k in range(n // x + 1))
    for x in range(2, 14):
        for y in range(x + 1, 14):
            if math.gcd(x, y) == 1:
                assert max(n for n in range(x * y) if not makes(x, y, n)) == x * y - x - y
    assert 4 * 6 - 4 - 6 == 14 and makes(4, 6, 14)
    assert max(n for n in range(0, 80, 2) if not makes(4, 6, n)) == 2


@proves("trick-image")
def replaced_exponents():
    """h(a)^n h(b)^n with powers of one string is regular; a separator keeps the comparison."""
    regular(lambda w: any(w == "0" * n + "00" * n for n in range(9)), "(000)*", "0", 15)
    regular(lambda w: any(w == "01" * n + "0101" * n for n in range(9)), "(010101)*", B, 12)
    not_regular(lambda w: any(w == "0" * n + "1" + "0" * n for n in range(30)), lambda i: "0" * i + "1", lambda i, j: "0" * i)


import ch05_examples  # noqa: E402,F401  the proofs of the folded examples join the same count

finish("05-regular-or-not")
