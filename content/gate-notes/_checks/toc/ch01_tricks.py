"""Chapter 1: every trick works where it says and fails where it says, and every folded example has its answer worked out."""
import os
import sys
from itertools import combinations, product
from math import comb

sys.path.insert(0, os.path.dirname(__file__))
from _lib01 import all_strings, concat, order, plus, power, prefixes, star, subsequences, substrings, tilings
from _tricks import finish, proves

N = 8
zeros = lambda ns: {"0" * n for n in ns}
count = lambda sigma, n, bad: sum(not any(b in w for b in bad) for w in map("".join, product(sigma, repeat=n)))
twins = lambda sigma: [c + c for c in sigma]
begins = lambda L: any(x != y and y.startswith(x) for x in L for y in L)
ends = lambda L: any(x != y and y.endswith(x) for x in L for y in L)


def left_cut(w, pieces):
    """Lay the first piece that fits, never backing up."""
    while w:
        fit = next((p for p in pieces if w.startswith(p)), None)
        if fit is None:
            return False
        w = w[len(fit):]
    return True


@proves("read-sets")
def small_numbers():
    """Three values show aⁿbⁿ. With i = j or j = k, equal values never show abcc."""
    assert ["a" * n + "b" * n for n in range(3)] == ["", "ab", "aabb"]
    real = {"a" * i + "b" * j + "c" * k for i in range(4) for j in range(4) for k in range(4) if i == j or j == k}
    assert "abcc" in real and "abcc" not in {"a" * n + "b" * n + "c" * n for n in range(9)}


@proves("two-blocks")
def multiply_blocks():
    """(m+1)(n+1) for every aᵐbⁿ; aabaa would give 18 and has 12."""
    for m in range(1, 7):
        for n in range(1, 7):
            assert len(substrings("a" * m + "b" * n)) == (m + 1) * (n + 1)
    assert len(substrings("aaabbbb")) == 20
    assert len(substrings("aabaa")) == 12 and 3 * 2 * 3 == 18


@proves("cse-1994-a-15")
def test_two():
    """n = 2 leaves only D; n = 1 leaves three options."""
    f = [lambda n: n, lambda n: n * n, lambda n: n * (n - 1) // 2, lambda n: n * (n + 1) // 2]
    assert len(substrings("ab")) - 1 == 3 and [g(2) for g in f] == [2, 4, 1, 3]
    assert [g(1) for g in f] == [1, 1, 0, 1]


@proves("cse-1998-a-23")
def test_three():
    """n = 3 leaves only D; aaa has 3."""
    assert len(substrings("abc")) - 1 == 6 and [3, 3 ** 2, 2 ** 3, 3 * 4 // 2] == [3, 9, 8, 6]
    assert len(substrings("aaa")) - 1 == 3


@proves("zero-one", "cse-2013-cs-8")
def zero_and_one():
    """∅ and {ε} multiply like 0 and 1; a union with another set keeps both."""
    box = {0: set(), 1: {""}}
    for x in box:
        assert star(box[x], N) == box[1]
        for y in box:
            assert concat(box[x], box[y]) == box[x * y] and box[x] | box[y] == box[min(1, x + y)]
        assert concat(box[x], {"a"}) == ({"a"} if x else set())
    a = star({"a"}, N)
    assert concat(set(), a) | concat({""}, {"b"}) == {"b"}
    assert concat(set(), a) | star(set(), N) == {""}
    assert {""} | {"a"} == {"", "a"}


@proves("take-shortest", "cse-2014-2-cs-15")
def one_short_string():
    """ε·b breaks the claim; from n = 1 on, `a` is out and `abb` breaks it. aⁿbⁿ·bⁿ still compares."""
    A, B = {"a" * n for n in range(N)}, {"b" * n for n in range(N)}
    tied = {"a" * n + "b" * n for n in range(N)}
    assert "b" in concat(A, B) and "b" not in tied
    P = concat(A - {""}, B - {""})
    assert "a" not in P and "abb" in P and "abb" not in tied
    assert concat(A, B, 7) == {w for w in all_strings("ab", 7) if "ba" not in w}
    kept = concat(tied, B, 7)
    assert kept == {"a" * i + "b" * j for i in range(N) for j in range(i, N) if i + j <= 7}
    # aⁱ and aʲ with i < j are told apart by bⁱ, so no finite automaton accepts it.
    assert all("a" * i + "b" * i in kept and "a" * j + "b" * i not in kept for i in range(3) for j in range(i + 1, 4))


@proves("forced-cut", "cse-2012-cs-25")
def cut_once():
    """When no piece begins another, one pass decides every string. {a, ab, ba} and aab show the failure."""
    pieces = all_strings("ab", 3)[1:]
    for L in combinations(pieces, 3):
        if not begins(L):
            for w in all_strings("ab", 7):
                assert left_cut(w, L) == bool(tilings(w, L))
    assert not left_cut("aab", ["a", "ab", "ba"]) and ["a", "ab"] in tilings("aab", ["a", "ab", "ba"])
    L = ["ab", "aa", "baa"]
    assert not begins(L) and "baaaaabaaaab" == "baa" + "aa" + "ab" + "aa" + "aa" + "b"
    assert [left_cut(w, L) for w in ("abaabaaabaa", "aaaabaaaa", "baaaaabaaaab", "baaaaabaa")] == [True, True, False, True]


@proves("cut-from-right")
def cut_backwards():
    """When no piece ends another, one pass from the right decides."""
    for L in combinations(all_strings("ab", 3)[1:], 3):
        if not ends(L):
            for w in all_strings("ab", 7):
                assert left_cut(w[::-1], [p[::-1] for p in L]) == bool(tilings(w, L))
    assert begins(["a", "ab"]) and not ends(["a", "ab"]) and tilings("abaab", ["a", "ab"]) == [["ab", "a", "ab"]]
    assert ends(["a", "ab", "ba"]) and begins(["a", "ab", "ba"])


@proves("machine-lengths", "cse-2018-cs-52")
def lengths_only():
    """Over one letter lengths decide. Odd lengths and ε settle at 2, and without ε they do not settle."""
    odd = range(1, 40, 2)
    assert order(zeros([0, *odd]), 38) == 2 and "00" not in zeros([0, *odd])
    assert power(zeros([0, *odd]), 2, 38) == zeros(range(39))
    assert order(zeros(odd), 38) is None and all(len(w) % 2 == 0 for w in power(zeros(odd), 2, 38))
    ends_b = {w for w in all_strings("ab", 2) if w.endswith("b")}
    assert "ab" in ends_b and "ba" not in ends_b


@proves("no-eps-no-stop")
def shortest_grows():
    """Without ε the shortest string of the k-th power has k times the length. ∅ settles at 1."""
    for L in combinations(all_strings("ab", 2)[1:], 2):
        m = min(map(len, L))
        assert all(min(map(len, power(set(L), k, 12))) == k * m for k in range(1, 6))
    assert order(set(), 9) == 1 and order(zeros(range(41)), 40) == 1 and order(zeros(range(1, 41)), 40) is None


@proves("read-back")
def star_travels():
    """ab*c backwards is cb*a; taking prefixes does not commute with reading backwards."""
    a = concat(concat({"a"}, star({"b"}, 6), 8), {"c"}, 8)
    assert {w[::-1] for w in a} == concat(concat({"c"}, star({"b"}, 6), 8), {"a"}, 8)
    assert {w[::-1] for w in prefixes("ab")} == {"", "a", "ba"} and prefixes("ba") == {"", "b", "ba"}


@proves("test-small")
def tiny_sets():
    """`a` breaks (L₁L₂)* = L₁*L₂*. The ∩ claim passes for all single letters and breaks with ε."""
    A, B = {"a"}, {"b"}
    assert "a" not in star(concat(A, B), 6) and "a" in concat(star(A, 6), star(B, 6))
    claim = lambda L, M, K: concat(L, M & K) == concat(L, M) & concat(L, K)
    assert all(claim({x}, {y}, {z}) for x in "ab" for y in "ab" for z in "ab")
    assert not claim({"", "a"}, {"a"}, {""})


@proves("sandwich")
def between():
    """Anything between the union and its star has the same star. (L₁*L₂)* loses L₁."""
    small = [set(c) for k in range(3) for c in combinations(["", "a", "b", "ab"], k)]
    S = lambda X: star(X, 6)
    for A in small:
        for B in small:
            for X in (concat(S(A), S(B), 6), S(A) | B, A | S(B), concat(S(B), S(A), 6)):
                assert A | B <= X <= S(A | B) and S(X) == S(A | B)
    lost = S(concat(S({"a"}), {"b"}, 6))
    assert "a" not in lost and all(w.endswith("b") for w in lost if w)


@proves("cse-2003-cs-7")
def no_inverse():
    """Joining adds lengths, so only ε has an inverse; Σ* is still a monoid."""
    W = all_strings("01", 3)
    assert all(len(u + v) == len(u) + len(v) for u in W for v in W)
    assert not any("0" + v == "" for v in W) and all(w + "" == "" + w == w for w in W)
    assert all((u + v) + w == u + (v + w) for u in W for v in W for w in W)
    assert not any(all(u + w == w for w in W[1:]) for u in W[1:])


@proves("one-less")
def next_power():
    """2ⁿ⁺¹ − 1 for two letters; for three letters it must be halved."""
    for n in range(8):
        assert len(all_strings("01", n)) == 2 ** (n + 1) - 1
        assert len(all_strings("abc", n)) == (3 ** (n + 1) - 1) // 2
    assert len(all_strings("abc", 2)) == 13 and len(all_strings("01", 3)) == 15


@proves("double-take-back")
def take_back():
    """Doubling with the take-back counts different subsequences of every string, not substrings."""
    def quick(w):
        have = [1]
        for i, c in enumerate(w):
            before = w.rfind(c, 0, i)
            have.append(2 * have[-1] - (have[before] if before >= 0 else 0))
        return have
    for w in all_strings("abc", 7):
        assert quick(w)[-1] == len(subsequences(w))
    assert quick("aba") == [1, 2, 4, 7]
    assert (len(subsequences("abab")), len(substrings("abab"))) == (12, 8)


@proves("test-recurrence", "cse-2016-1-cs-2")
def small_counts():
    """2, 3, 5 leaves one recurrence. For no 111, doubling fits until length 3."""
    x = [count("01", n, ["11"]) for n in range(5)]
    assert x[1:] == [2, 3, 5, 8]
    assert [p * x[2] + q * x[1] for p, q in ((1, 2), (1, 1), (2, 1), (2, 2))] == [7, 5, 8, 10]
    assert [count("01", n, ["111"]) for n in range(4)] == [1, 2, 4, 7]


@proves("cse-2015-1-cs-49")
def go_to_four():
    """At n = 4 all four options differ; at n = 3 A and C agree."""
    a = [2 ** n - count("01", n, ["11"]) for n in range(5)]
    assert a[1:] == [0, 1, 3, 8]
    at = lambda n: [p * a[n - 2] + q * a[n - 1] + 2 ** (n - 2) for p, q in ((1, 1), (1, 2), (2, 1), (2, 2))]
    assert at(4) == [8, 11, 9, 12] and at(3)[0] == at(3)[2] == 3


@proves("first-then-less", "cse-2025-1-cs-20")
def one_choice_less():
    """k(k−1)ⁿ⁻¹ when all equal pairs are banned; not when only one is."""
    for sigma in ("ab", "abc", "abcd"):
        for n in range(1, 7):
            assert count(sigma, n, twins(sigma)) == len(sigma) * (len(sigma) - 1) ** (n - 1)
    assert count("abc", 4, twins("abc")) == 24 and count("01", 3, ["11"]) == 5
    assert 3 ** 5 - count("abc", 5, twins("abc")) == 195 and 3 ** 5 - count("abc", 5, ["aa"]) == 79


@proves("cse-1999-a-3")
def one_and_one():
    """n = k = 1 gives 2, which no option gives. If n is the whole length the count changes."""
    assert count("01", 2, ["11"]) - 1 == 2 and [comb(0, 1), comb(1, 1), comb(1, 2)] == [0, 1, 0]
    good = lambda length, k: sum(w.count("1") == k and "11" not in w for w in map("".join, product("01", repeat=length)))
    for n in range(1, 8):
        for k in range(1, n + 1):
            assert good(n, k) == comb(n - k + 1, k)
            if n + k <= 10:
                assert good(n + k, k) == comb(n + 1, k)


# ── The folded examples ─────────────────────────────────────────────────────
rev = lambda A: {w[::-1] for w in A}


@proves("ex-sub-eps")
def gate_parts():
    """gate has 11 substrings and 10 without ε."""
    assert len(substrings("gate")) == 11 and len(substrings("gate") - {""}) == 10


@proves("ex-sub-gap")
def three_candidates():
    """aab and bab are substrings of aabab; abb only a subsequence."""
    assert [w in substrings("aabab") for w in ("aab", "abb", "bab")] == [True, False, True]
    assert "abb" in subsequences("aabab")


@proves("ex-sub-period")
def periodic():
    """abab has 8 different substrings, (ab)^10 has 40."""
    assert len(substrings("abab")) == 8 and len(substrings("ab" * 10)) == 40


@proves("ex-sub-back")
def length_from_count():
    """Only n = 10 gives 56 substrings with ε."""
    assert [n for n in range(1, 27) if len(substrings("abcdefghijklmnopqrstuvwxyz"[:n])) == 56] == [10]


@proves("ex-empty-three", "ex-empty-keep", "ex-empty-undo", "ex-empty-plus")
def empty_examples():
    """Union, join and star with ∅ and {ε}, and undoing a join with one letter."""
    assert (len(set() | {""}), len(concat(set(), {"", "a"})), len(star(set(), N))) == (1, 0, 1)
    assert concat({"a", "b"}, {"", "a"}) == {"a", "b", "aa", "ba"}
    found = [set(c) for k in range(4) for c in combinations(all_strings("ab", 2), k) if concat({"a"}, set(c)) == {"a", "ab"}]
    assert found == [{"", "b"}]
    assert plus(star(set(), N) | set(), N) == {""} and concat(plus(set(), N), star({"a"}, N)) == set()


@proves("ex-dial-pick", "ex-dial-one", "ex-dial-same", "ex-dial-three")
def free_counts():
    """Each set chooses its own number."""
    A, B = {"a" * n for n in range(N)}, {"b" * n for n in range(N)}
    assert "abbbb" in concat(A, B)
    P = concat(A - {""}, B - {""})
    assert [w for w in ("", "a", "ab", "abb") if w in P] == ["ab", "abb"]
    lengths = {2 * i + 3 * j for i in range(20) for j in range(20)}
    assert [n for n in range(40) if n not in lengths] == [1]
    Q = concat(A, {"b" * n + "c" * n for n in range(N)})
    assert "a" in Q and "a" not in {"a" * n + "b" * n + "c" * n for n in range(N)}


@proves("ex-cut-zero", "ex-cut-words", "ex-cut-spare", "ex-cut-many")
def cutting():
    """Membership in a star, a spare piece, and the number of cuts."""
    assert [w for w in ("", "ab", "aab", "abab") if w in star({"ab"}, N)] == ["", "ab", "abab"]
    assert star({"aa", "ab", "ba", "bb"}, N) == {w for w in all_strings("ab", N) if len(w) % 2 == 0}
    L = ("a", "aa", "ab")
    same = [set(c) for k in range(4) for c in combinations(L, k) if star(set(c), N) == star(set(L), N)]
    assert same[0] == {"a", "ab"} and all({"a", "ab"} <= c for c in same)
    assert len(tilings("abab", ["a", "b", "ab"])) == 4


@proves("ex-pow-single", "ex-pow-closed", "ex-pow-size", "ex-pow-two")
def power_examples():
    """Powers of one string, of the even lengths, and of finite sets with ε."""
    assert power({"00"}, 3) == {"0" * 6} and order({"00"}, 60, limit=20) is None
    even = zeros(range(0, 41, 2))
    assert order(even, 40) == 1 and star(even, 40) == even
    assert len(power({"", "0"}, 10)) == 11
    assert len(power({"", "a", "b"}, 4)) == 31 and order({"", "a", "b"}, 11, limit=9) is None


@proves("ex-rev-sets", "ex-rev-same", "ex-rev-pal", "ex-rev-long")
def reversals():
    """The reversal of two sets, of three languages and of a join with three parts."""
    assert rev(concat({"ab", "b"}, {"a"})) == concat({"a"}, {"ba", "b"}) == {"aba", "ab"}
    W = set(all_strings("ab", N))
    keep = [{w for w in W if "ba" not in w}, {w for w in W if w.count("a") == w.count("b")}, {w for w in W if w.startswith("a")}]
    assert [rev(L) == L for L in keep] == [False, True, False]
    assert rev({"ab", "ba"}) == {"ab", "ba"} and not any(w == w[::-1] for w in ("ab", "ba"))
    a, b, ab = star({"a"}, N), {"b"}, star({"ab"}, N)
    back = concat(concat(star({"ba"}, N), b, N), a, N)
    assert rev(concat(concat(a, b, N), ab, N)) == back
    assert min((w for w in back if w.count("b") == 2), key=len) == "bab"


@proves("ex-law-luck", "ex-law-square", "ex-law-cancel", "ex-law-tail")
def law_examples():
    """One lucky case, the square of a union, no cancelling, and the repaired star."""
    assert concat({"a"}, {"aa"}) == concat({"aa"}, {"a"}) and concat({"a"}, {"b"}) != concat({"b"}, {"a"})
    small = [set(c) for k in range(3) for c in combinations(["", "a", "b", "ab"], k)]
    S, J = (lambda X: star(X, 6)), (lambda X, Y: concat(X, Y, 6))
    for A in small:
        for B in small:
            assert power(A | B, 2) == power(A, 2) | concat(A, B) | concat(B, A) | power(B, 2)
            assert J(S(J(S(A), B)), S(A)) == S(A | B)
    assert "ba" not in power({"a"}, 2) | concat({"a"}, {"b"}) | power({"b"}, 2)
    assert concat({"", "a"}, {"", "a", "aa"}) == concat({"", "a"}, {"", "aa"}) == {"a" * n for n in range(4)}
    A, B = {"a"}, {"b"}
    assert S(A | B) - S(J(S(A), B)) == {w for w in all_strings("ab", 6) if w.endswith("a")}


@proves("ex-ch-both", "ex-ch-block", "ex-ch-forced", "ex-ch-exact", "ex-ch-greedy")
def choosing():
    """Subsequences and languages counted one by one."""
    assert subsequences("abc") - substrings("abc") == {"ac"} and (len(subsequences("abc")), len(substrings("abc"))) == (8, 7)
    assert len(subsequences("aab")) == 6 and len(subsequences("aaabb")) == 12
    W = all_strings("01", 2)
    assert sum("" in c for k in range(8) for c in combinations(W, k)) == 64
    assert len(list(combinations([w for w in all_strings("01", 3) if len(w) == 3], 2))) == 28
    assert "abba" in subsequences("aabbab") and "babb" not in subsequences("aabbab")


@proves("ex-gr-sorted", "ex-gr-fib", "ex-gr-minus")
def growing():
    """No 01, no 00, and no ab over three letters."""
    assert all(count("01", n, ["01"]) == n + 1 for n in range(9))
    assert count("01", 10, ["00"]) == 144
    x = [count("abc", n, ["ab"]) for n in range(8)]
    assert x[:5] == [1, 3, 8, 21, 55] and all(x[n] == 3 * x[n - 1] - x[n - 2] for n in range(2, 8))


@proves("ex-tw-two", "ex-tw-one", "ex-tw-least", "ex-tw-full")
def neighbours():
    """Alternating strings, exactly one equal pair, at least one 11, and full gaps."""
    assert all(count("ab", n, ["aa", "bb"]) == 2 for n in range(1, 12))
    bits = lambda n: map("".join, product("01", repeat=n))
    assert sum(sum(x == y for x, y in zip(w, w[1:])) == 1 for w in bits(5)) == 8
    assert sum("11" in w for w in bits(4)) == 8
    fits = lambda z, o: [w for w in bits(z + o) if w.count("1") == o and "11" not in w]
    assert fits(5, 7) == [] and fits(5, 6) == ["10101010101"]


finish("01-foundations")
