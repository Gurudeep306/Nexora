"""Chapter 8: every trick works where it says so, and gives a wrong answer where it says it fails (tools in _lib08.py)."""
import os
import sys
from itertools import product

sys.path.insert(0, os.path.dirname(__file__))
import ch08_examples  # noqa: F401  the proofs of the folded examples
from _lib08 import Cfg, beaten, blocks, context_free, made, not_regular, survivor
from _tricks import finish, proves
from toclib import bank, smallest, words

B, AB, ABC, ABCD = "01", "ab", "abc", "abcd"
rev = lambda w: w[::-1]
prime = lambda n: n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))
copy = lambda w: len(w) % 2 == 0 and w[: len(w) // 2] == w[len(w) // 2:]
abc = lambda i, j, k: "a" * i + "b" * j + "c" * k
abcd = lambda i, j, k, l: abc(i, j, k) + "d" * l
two = lambda i, j: "a" * i + "b" * j
low = lambda s, n: {w for w in s if len(w) <= n}
equal3 = blocks(ABC, lambda i, j, k: i == j == k)
regular = smallest


def fails(rule, witness, **k):
    """Not context-free."""
    beaten(rule, witness, **k)


def needs_stack():
    """a^n b^n is context-free and not regular."""
    context_free(made(lambda n: two(n, n), 1, 12), {"S": "aSb|"}, 12)
    not_regular(blocks(AB, lambda i, j: i == j), lambda i: "a" * i, lambda i: "b" * i)


def three_counts():
    """a^n b^n c^n is not context-free."""
    fails(equal3, lambda p: abc(p, p, p))


def copies():
    """ww is not context-free, its complement is."""
    fails(copy, lambda p: two(p, p) * 2)
    context_free({w for w in words(AB, 8) if not copy(w)}, {"S": "PQ|QP|P|Q", "P": "aPa|aPb|bPa|bPb|a", "Q": "aQa|aQb|bQa|bQb|b"}, 8)


def options(qid):
    return {o["l"]: o["t"] for o in bank([qid])[qid]["options"]}


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves("trick-same-sign")
def same_sign():
    """Same signs and a fixed side: a DFA is enough. One other sign, i - j = 3: it is not."""
    regular(AB, blocks(AB, lambda i, j: 2 * i + 3 * j <= 7), look=6, verify=8)
    regular(AB, blocks(AB, lambda i, j: 2 * i + 3 * j == 12), look=7, verify=9)
    assert max(2 * i + 3 * j for i in range(11) for j in range(7) if 2 * i + 3 * j <= 20) == 20
    assert len(made(abc, 3, 30, lambda i, j, k: i + j + k == 10)) == 66
    not_regular(blocks(AB, lambda i, j: i - j == 3), lambda i: "a" * (i + 3), lambda i: "b" * i)


def closes(text):
    """Do the brackets ( ) and [ ] close properly?"""
    stack = []
    for c in text:
        if c in "([":
            stack.append(c)
        elif not stack or stack.pop() + c not in ("()", "[]"):
            return False
    return not stack


@proves("trick-brackets")
def brackets():
    """The three ways to pair four blocks, and one equation where the arcs would cross but nothing is wrong."""
    assert [closes(x) for x in ("([])", "()[]", "([)]")] == [True, True, False]
    context_free(made(lambda m, n: abcd(m, n, n, m), 2, 12), {"S": "aSd|X", "X": "bXc|"}, 12)
    context_free(made(lambda m, n: abcd(m, m, n, n), 2, 12), {"S": "XY", "X": "aXb|", "Y": "cYd|"}, 12)
    fails(blocks(ABCD, lambda i, j, k, l: i == k and j == l), lambda p: abcd(p, p, p, p))
    # i + k = j + l: a's pay for b's or d's, c's for d's, b's (when too many) for c's
    context_free(made(abcd, 4, 10, lambda i, j, k, l: i + k == j + l), {"S": "aSd|XY", "X": "aXb|", "Y": "PQ", "P": "bPc|", "Q": "cQd|"}, 10)


@proves("trick-zero", "cse-2018-cs-35")
def set_to_zero():
    """q = 0 leaves a bad pattern in III and IV. a^n b^n c^n with n = 0, and IV with n = 1, leave an easy one."""
    third = lambda i, j, k, l: i == j == k and k != l
    fourth = lambda i, j, k, l: i * j == k + l
    assert all(third(i, j, k, 0) == (i == j == k >= 1) for i, j, k in product(range(8), repeat=3))
    assert all(fourth(i, j, k, 0) == (k == i * j) for i, j, k in product(range(8), repeat=3))
    fails(blocks(ABC, lambda i, j, k: i == j == k >= 1), lambda p: abc(p, p, p))
    fails(blocks(ABC, lambda i, j, k: k == i * j), lambda p: abc(p, p, p * p), upto=5)
    assert [x for x, t in options("cse-2018-cs-35").items() if not {"III", "IV"} & set(t.replace(" only", "").split(" and "))] == ["B"]
    three_counts()
    assert {w for w in made(lambda n: abc(n, n, n), 1, 12) if "a" not in w} == {""}
    context_free(made(lambda k, l: "a" * (k + l) + "b" + "c" * k + "d" * l, 2, 11), {"S": "aSd|X", "X": "aXc|b"}, 11)


def mid(s, f):
    """s = w x f(w) with w and x non-empty."""
    return any(s[-k:] == f(s[:k]) for k in range(1, (len(s) + 1) // 2) if len(s) > 2 * k)


@proves("trick-swallow")
def swallow():
    """w x w^R is "first = last, length at least 3". For w x w the same shortcut misses abbab, and it is not regular."""
    ends = lambda s: len(s) >= 3 and s[0] == s[-1]
    assert all(mid(s, rev) == ends(s) for s in words(AB, 11))
    regular(AB, ends)
    assert mid("abbab", lambda w: w) and not ends("abbab")
    # a^i b b a^j b has a border around a middle part exactly when j >= i (and i >= 1)
    rule = lambda s: mid(s, lambda w: w)
    assert all(rule("a" * i + "bb" + "a" * j + "b") == (j >= i) for i in range(1, 9) for j in range(1, 9))
    not_regular(rule, lambda i: "a" * (i + 1) + "bb", lambda i: "a" * (i + 1) + "b", size=8)


def cut_blocks(w):
    """w cut before every a that follows a b."""
    out = [""]
    for i, c in enumerate(w):
        if c == "a" and i and w[i - 1] == "b":
            out.append("")
        out[-1] += c
    return out


@proves("trick-star")
def star():
    """Sums of lengths from any set end in equal steps. Two letters: not regular."""
    for gen in [{4, 7}, {6, 9, 20}, {n for n in range(99) if prime(n)}, {4, 6}, {5}, {9, 16, 25, 36, 49, 64, 81}]:
        reach = {0}
        for n in range(1, 400):
            if any(n - g in reach for g in gen):
                reach.add(n)
        step = min(gen)  # with one generator g: once a length works, that length + g works
        assert all(n + step in reach for n in reach if n + step < 400)
        assert all((n in reach) == (n + step in reach) for n in range(120, 390))
    sums = {0}
    for n in range(1, 200):
        if any(n - g in sums for g in (2, 3)):
            sums.add(n)
    assert set(range(200)) - sums == {1}
    starred = lambda w: (lambda parts: "".join(parts) == w and all(len(x) == 2 * x.count("a") for x in parts))(cut_blocks(w))
    not_regular(starred, lambda i: "a" * (i + 1), lambda i: "b" * (i + 1))
    fails(lambda w: set(w) <= {"a"} and prime(len(w)), lambda p: "a" * next(n for n in range(p + 2, 99) if prime(n)), repeats=range(0, 60))


@proves("trick-fake-product")
def fake_product():
    """Compared with a number or a remainder a product is regular, compared with a count it is not context-free."""
    assert sorted(made(two, 2, 13, lambda i, j: i * j == 12), key=len) and len(made(two, 2, 13, lambda i, j: i * j == 12)) == 6
    regular(AB, blocks(AB, lambda i, j: i * j % 2 == 0))
    regular(AB, blocks(AB, lambda i, j: i * j <= 5), look=7, verify=9)
    fails(blocks(ABC, lambda i, j, k: k == i * j), lambda p: abc(p, p, p * p), upto=5)


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("trick-witness")
def edge():
    """a^p b^p c^p wins for m <= n, a^p b^p does not: v = a, y = b survives."""
    rule = blocks(ABC, lambda i, j, k: i == j and k <= i)
    fails(rule, lambda p: abc(p, p, p))
    for p in range(2, 7):
        assert survivor(rule, abc(p, p, 0), p)
        assert all(rule("a" * (p - 1) + "a" * i + "b" * i + "b" * (p - 1)) for i in range(6))


@proves("trick-loop")
def loop():
    """The variable that comes back gives v and y. A variable that never finishes gives nothing."""
    got = Cfg({"S": "aSbb|c"}).words(25)
    assert all("a" * i + "c" + "bb" * i in got for i in range(8))
    assert Cfg({"S": "AB|a", "A": "a|b", "B": "AA|b"}).words(20) == Cfg({"S": "AB|a", "A": "a|b", "B": "AA|b"}).words(3)  # none comes back: finite
    assert Cfg({"S": "a|A", "A": "aA"}).words(12) == {"a"}


@proves("trick-pin")
def pin():
    """One a leaves b^n c^n d^n behind it; no a leaves all of b*c*d*."""
    rule = blocks(ABCD, lambda i, j, k, l: i == 0 or j == k == l)
    assert all(survivor(rule, w, 1) for w in words(ABCD, 6, 1) if rule(w))
    fails(lambda w: w.count("a") == 1 and rule(w), lambda p: abcd(1, p, p, p))
    assert all(rule(w) for w in made(lambda j, k, l: abcd(0, j, k, l), 3, 9))


# ── Lesson 3 ────────────────────────────────────────────────────────────────
U = frozenset(range(3))
SETS = [frozenset(x for x in U if m >> x & 1) for m in range(8)]


@proves("trick-extreme", "cse-2021-1-cs-1")
def extreme():
    """Everything in place of L1 turns L1 - L2 into a complement; it turns the unsafe L1 ∩ L2 into L2."""
    for l in SETS:
        assert U - l == U.difference(l) and U & l == l and U | l == U
    copies()  # a complement of a context-free language that is not context-free
    left, right = made(lambda n, m: abc(n, n, m), 2, 10), made(lambda n, m: abc(m, n, n), 2, 10)
    context_free(left, {"S": "XC", "X": "aXb|", "C": "cC|"}, 10)
    context_free(right, {"S": "AX", "X": "bXc|", "A": "aA|"}, 10)
    assert left & right == made(lambda n: abc(n, n, n), 1, 10)
    three_counts()


@proves("trick-complement-test")
def complement_test():
    """"Not a copy" has a complement that is not context-free. The complement of ww^R is context-free, so it says nothing."""
    copies()
    context_free(
        {w for w in words(AB, 8) if not (len(w) % 2 == 0 and w == rev(w))},
        {"S": "aSa|bSb|aXb|bXa|a|b", "X": "aX|bX|"}, 8,
    )  # that ww^R has no deterministic PDA is Hopcroft, Motwani and Ullman, section 6.4.3


@proves("trick-sort")
def sort_letters():
    """The order a, b, c, d makes the pairs cross; the order a, c, b, d puts them side by side."""
    rule = lambda w: w.count("a") == w.count("c") and w.count("b") == w.count("d")
    assert {w for w in words(ABCD, 8) if rule(w) and w == "".join(sorted(w))} == made(lambda m, n: abcd(m, n, m, n), 2, 8)
    fails(blocks(ABCD, lambda i, j, k, l: i == k and j == l), lambda p: abcd(p, p, p, p))
    order = lambda w: w == "".join(c * w.count(c) for c in "acbd")
    context_free({w for w in words(ABCD, 8) if rule(w) and order(w)}, {"S": "XY", "X": "aXc|", "Y": "bYd|"}, 8)


@proves("trick-free-counts")
def free_counts():
    """Two different equations leave one point; the same equation twice leaves a^n b^n."""
    assert made(two, 2, 40, lambda i, j: j == 2 * i and i == 2 * j) == {""}
    for a, b, c, d in product(range(1, 5), repeat=4):  # a i = b j and c i = d j
        if a * d != b * c:
            assert made(two, 2, 30, lambda i, j: a * i == b * j and c * i == d * j) == {""}
    assert made(two, 2, 12, lambda i, j: i == j and 2 * i == 2 * j) == made(lambda n: two(n, n), 1, 12)
    needs_stack()


@proves("trick-repair", "cse-1996-a-34")
def repair():
    """Equal counts: every start can be repaired. Fixed order: ba never can."""
    equal = lambda w: w and w.count("0") == w.count("1")
    for u in words(B, 9):
        d = u.count("0") - u.count("1")
        assert equal(u + ("1" * d if d > 0 else "0" * -d if d < 0 else "" if u else "01"))
    assert equal("01")  # so 01 is a prefix with equal counts: A and C are out
    assert "aab" + "b" == two(2, 2)
    assert not any(("ba" + v) == two(n, n) for v in words(AB, 8) for n in range(6))
    assert not any(("10" + v).count("10") == 0 for v in words(B, 6))


@proves("trick-erase")
def erase():
    """a^n b^(n^2) without a's is the squares. a^n b^n c^n without b's and c's is a*."""
    curve = {two(n, n * n) for n in range(9)}
    assert {len(w.replace("a", "")) for w in curve} == {n * n for n in range(9)}
    fails(lambda w: set(w) <= {"b"} and int(len(w) ** 0.5) ** 2 == len(w), lambda p: "b" * (p + 1) ** 2)
    assert {w.replace("b", "").replace("c", "") for w in made(lambda n: abc(n, n, n), 1, 30)} == {"a" * n for n in range(11)}
    three_counts()


# ── Past questions: one balance ─────────────────────────────────────────────
zoz = lambda ok: made(lambda p, q, r: "0" * p + "1" * q + "0" * r, 3, 9, ok)


@proves("cse-2013-cs-32")
def no_condition():
    """0*1*0* and so its complement are regular; the complement of the p != r language is not."""
    free = lambda w: "0" not in w.strip("0") and set(w) <= set(B)
    assert low(zoz(lambda p, q, r: True), 9) == {w for w in words(B, 9) if free(w)}
    regular(B, lambda w: not free(w))
    second = {"0" * p + "1" * q + "0" * r for p in range(26) for q in range(3) for r in range(26) if p != r}
    not_regular(lambda w: w not in second, lambda i: "0" * i + "1", lambda i: "0" * i)


@proves("cse-2010-cs-40")
def fixed_factors():
    """All four with a grammar; i = j^2 is beaten."""
    pair = lambda ok: made(lambda i, j: "0" * i + "1" * j, 2, 10, ok)
    context_free(pair(lambda i, j: i != j), {"S": "0S1|X|Y", "X": "0X|0", "Y": "1Y|1"}, 10)
    context_free(pair(lambda i, j: i == j), {"S": "0S1|"}, 10)
    context_free(pair(lambda i, j: i == 2 * j + 1), {"S": "00S1|0"}, 10)
    context_free(pair(lambda i, j: i != 2 * j), {"S": "00S1|X|Y|0Y", "X": "0X|0", "Y": "1Y|1"}, 10)
    fails(blocks(B, lambda i, j: i == j * j), lambda p: "0" * (p + 1) ** 2 + "1" * (p + 1), upto=5)


@proves("it-2008-it-33")
def forced_letter():
    """With k >= 1 nothing is in both, with k >= 0 the empty string is."""
    first = lambda k0: made(abc, 3, 12, lambda i, j, k: i == j and k >= k0)
    second = made(lambda i: two(i, 2 * i), 1, 12)
    assert not first(1) & second and first(0) & second == {""}
    not_regular(blocks(ABC, lambda i, j, k: i == j and k), lambda i: "a" * i, lambda i: "b" * i + "c")


@proves("cse-2004-cs-87")
def sum_or_product():
    """c^(m+n) has a grammar and is not regular, c^(mn) is beaten."""
    context_free(made(abc, 3, 12, lambda i, j, k: i and j and k == i + j), {"S": "aSc|aXc", "X": "bXc|bc"}, 12)
    not_regular(blocks(ABC, lambda i, j, k: i and j and k == i + j), lambda i: "a" * (i + 1) + "b", lambda i: "c" * (i + 2))
    fails(blocks(ABC, lambda i, j, k: i and j and k == i * j), lambda p: abc(p, p, p * p), upto=5)


@proves("cse-2026-2-cs-38")
def only_and_hurts():
    """C closes, B crosses, A and D are balances. With j at most 5 even the crossing one has a grammar."""
    brackets()
    assert closes("([])") and not closes("([)]")
    context_free(made(abcd, 4, 10, lambda i, j, k, l: i + j == k + l), {"S": "aSd|X|Y", "X": "aXc|E", "Y": "bYd|E", "E": "bEc|"}, 10)
    names = "ABCDEF"
    rules = {"S": "|".join(n + "d" * j for j, n in enumerate(names))} | {n: f"a{n}c|{'b' * j}" for j, n in enumerate(names)}
    context_free(made(abcd, 4, 14, lambda i, j, k, l: i == k and j == l <= 5), rules, 14)


@proves("cse-2021-2-cs-41")
def empty_w():
    """w empty gives every string in C, and D is one palindrome. With w non-empty 01 is missing."""
    short = list(words(B, 3))
    assert {w + x + rev(w) for w in short for x in words(B, 6)} >= set(words(B, 6))
    assert {w + x + rev(x) + rev(w) for w in short for x in short} == {w + rev(w) for w in words(B, 6)}
    ends = {w + x + rev(w) for w in short if w for x in words(B, 6)}
    assert "01" not in ends and all((s in ends) == (len(s) >= 2 and s[0] == s[-1]) for s in words(B, 7))
    context_free({w + rev(w) + x + rev(x) for w in words(B, 4) for x in words(B, 4)}, {"S": "XX", "X": "0X0|1X1|"}, 8)
    double = lambda s: len(s) % 2 == 0 and any(s[len(s) // 2:] == rev(s[:i]) + rev(s[i:len(s) // 2]) for i in range(len(s) // 2 + 1))
    fails(double, lambda p: "0" * p + "1" * p + "0" * p + "1" * p)


def wawb(s):
    """s = w a^n w^R b^n."""
    return any(s.endswith("b" * n) and (len(s) - 2 * n) % 2 == 0 and (w := s[: (len(s) - 2 * n) // 2]) + "a" * n + rev(w) + "b" * n == s for n in range(len(s) // 2 + 1))


@proves("cse-2019-cs-31")
def cross_with_words():
    """C is beaten. With w over one letter it is a^(2k+n) b^n, which has a grammar."""
    assert not closes("([)]") and closes("()") and closes("([])")
    fails(wawb, lambda p: "b" + "a" * p + "b" + "a" * p + "b" + "a" * p + "b" + "b" * p)
    one = made(lambda k, n: "a" * k + "a" * n + "a" * k + "b" * n, 2, 12)
    assert one == made(lambda k, n: "a" * (2 * k + n) + "b" * n, 2, 12)
    context_free(one, {"S": "aaS|X", "X": "aXb|"}, 12)


@proves("cse-2015-3-cs-32")
def a_and_b_take_turns():
    """a^m b^n a^m b^n is beaten; with one letter only it is every even length from 4."""
    test = made(lambda m, n: two(m, n) * 2, 2, 70, lambda m, n: m and n)
    fails(test.__contains__, lambda p: two(p, p) * 2, upto=5)
    context_free(made(lambda m, n: two(m, n) + "a" * n + "b" * m, 2, 12, lambda m, n: m and n), {"S": "aSb|aXb", "X": "bXa|ba"}, 12)
    context_free(made(lambda n: two(2 * n + 1, n), 1, 12), {"S": "aaSb|a"}, 12)
    assert {2 * (m + n) for m in range(1, 9) for n in range(1, 9)} == set(range(4, 33, 2))


@proves("cse-2025-1-cs-35")
def extra_letter():
    """c^(m+n) after a^m b^m only says more c's; after a^m b^n it is a real sum."""
    assert made(lambda m, n: abc(m, m, m + n), 2, 15, lambda m, n: m and n) == made(abc, 3, 15, lambda i, j, k: i == j and 1 <= i < k)
    fails(blocks(ABC, lambda i, j, k: i == j and 1 <= i < k), lambda p: abc(p, p, p + 1))
    sum_or_product()


@proves("cse-2016-2-cs-43")
def count_letters():
    """One letter for three growing blocks is beaten, a^n b^5 c^n has a grammar."""
    fails(blocks(ABC, lambda i, j, k: i and i == j and k == 2 * i), lambda p: abc(p, p, 2 * p))
    sum_or_product()
    context_free(made(lambda n: abc(n, 5, n), 1, 15), {"S": "aSc|bbbbb"}, 15)


@proves("cse-2011-cs-26")
def all_three():
    """0^p 1^p 0^p is beaten. With q = p + r there is a grammar."""
    fails({"0" * p + "1" * p + "0" * p for p in range(40)}.__contains__, lambda p: "0" * p + "1" * p + "0" * p)
    context_free(zoz(lambda p, q, r: q == p + r), {"S": "XY", "X": "0X1|", "Y": "1Y0|"}, 9)


def zoz_up(n, ok):
    return made(lambda p, q, r: "0" * p + "1" * q + "0" * r, 3, n, ok)


@proves("cse-2006-cs-19")
def cut_the_sum():
    """L1 cut as 0^m 0^n 1^n 0^m is nested; with d for one of the 0s the order is fixed and it is beaten."""
    assert made(lambda n, m: "0" * (n + m) + "1" * n + "0" * m, 2, 12) == made(lambda n, m: "0" * m + "0" * n + "1" * n + "0" * m, 2, 12)
    context_free(made(lambda n, m: "0" * (n + m) + "1" * n + "0" * m, 2, 12), {"S": "0S0|X", "X": "0X1|"}, 12)
    assert made(lambda n, m: "0" * (n + m) + "1" * (n + m) + "0" * m, 2, 12) == zoz_up(12, lambda k, q, m: k == q and m <= k)
    fails(made(lambda k, m: "0" * k + "1" * k + "0" * m, 2, 60, lambda k, m: m <= k).__contains__, lambda p: "0" * p + "1" * p + "0" * p)
    fails(blocks("ad10", lambda i, j, k, l: i == k and j == l), lambda p: "a" * p + "d" * p + "1" * p + "0" * p)


# ── Past questions: copies, one letter, the lemma ───────────────────────────
@proves("cse-2022-cs-38")
def one_bad_part():
    """ww is not context-free, its complement and both others are, and their intersection is not."""
    extreme()
    parts = {"B": (True, False), "C": (True, True, False), "D": (True, False)}  # what each part of the option is
    assert [x for x, p in parts.items() if not all(p)] == ["B", "C", "D"] and any(parts["B"])


@proves("cse-2020-cs-32")
def one_symbol_x():
    """w x y x with one-symbol x gives the whole language. For x y x it misses 01101."""
    whole = lambda s: any(s[-k:] == s[i:i + k] for k in range(1, len(s)) for i in range(1, len(s) - 2 * k))
    single = lambda s: any(s[i] == s[-1] for i in range(1, len(s) - 2))
    assert all(whole(s) == single(s) for s in words(B, 11))
    regular(B, single, look=5, verify=10)
    copies()
    bare = lambda s: mid(s, lambda w: w)
    assert bare("01101") and "01101"[0] != "01101"[-1]
    not_regular(bare, lambda i: "0" * (i + 1) + "11", lambda i: "0" * (i + 1) + "1", size=8)


@proves("cse-2017-2-cs-40", "cse-2008-cs-9")
def one_letter():
    """Primes are neither regular nor context-free. a^n b^n is the look-alike with two letters, a star the one that is regular."""
    star()
    needs_stack()
    left = [x for x, t in options("cse-2017-2-cs-40").items() if "I" not in t.replace(" only", "").replace(" and ", ", ").split(", ") and "IV" in t]
    assert left == ["D"]


@proves("cse-1999-b-55")
def two_blocks():
    """i = 0 beats every cut of 0^p 1^p c 0^p 1^p; 0^p c 0^p has a cut that survives."""
    rule = lambda s: s.count("c") == 1 and s.split("c")[0] == s.split("c")[1]
    fails(rule, lambda p: "0" * p + "1" * p + "c" + "0" * p + "1" * p, repeats=(0,), upto=8)
    for p in range(3, 8):
        assert survivor(rule, "0" * p + "c" + "0" * p, p)


@proves("cse-1994-a-18")
def look_for_a_copy():
    """w c w is beaten; opening and closing words are brackets with a grammar."""
    two_blocks()
    nested = lambda w: (lambda h: min(h) >= 0 and h[-1] == 0)([0] + [w[: i + 1].count("b") - w[: i + 1].count("e") for i in range(len(w))])
    context_free({w for w in words("be", 10) if nested(w)}, {"S": "bSeS|"}, 10)


# ── Past questions: closure ─────────────────────────────────────────────────
@proves("cse-2017-2-cs-4", "cse-1999-a-29")
def who_gets_the_bar():
    """X - Y is X and not Y: the bar is on the language taken away. R - L with R everything is the complement of L."""
    assert all(x - y == x & (U - y) for x in SETS for y in SETS)
    assert all(U - l == U.difference(l) for l in SETS)
    copies()
    assert [x for x, t in options("cse-2017-2-cs-4").items() if "II" not in t.replace(" only", "").replace(" and ", ", ").split(", ")] == ["B", "D"]


@proves("cse-2001-a-5", "cse-1999-a-5")
def guess():
    """Union needs a guess. For DCFLs it fails and complement is safe; regular languages have both, and star and intersection."""
    extreme()
    differ = made(abc, 3, 9, lambda i, j, k: i != j) | made(abc, 3, 9, lambda i, j, k: j != k)
    assert made(abc, 3, 9) - differ == made(lambda n: abc(n, n, n), 1, 9)
    even, ends = (lambda w: w.count("a") % 2 == 0), (lambda w: w[-1:] == "b")
    for rule in (lambda w: even(w) and ends(w), lambda w: even(w) or ends(w), lambda w: not ends(w)):
        regular(AB, rule)
    kept = [x for x, t in options("cse-1999-a-5").items() if not any(k in t.lower() for k in ("intersection", "complement"))]
    assert kept == ["B"]


@proves("cse-1992-a-2-xix")
def one_new_rule():
    """The two rules give union and star. L with a regular partner is safe with no such rule: a^n b^n with n even."""
    a, b = made(lambda n: two(n, n), 1, 10), made(lambda n: two(n, 2 * n), 1, 10)
    context_free(a | b, {"S": "X|Y", "X": "aXb|", "Y": "aYbb|"}, 10)
    runs, grew = {""}, True
    while grew:
        more = {x + y for x in runs for y in a if len(x + y) <= 10} | runs
        grew, runs = more != runs, more
    context_free(runs, {"S": "XS|", "X": "aXb|"}, 10)
    context_free({w for w in a if w.count("a") % 2 == 0}, {"S": "aaSbb|"}, 10)
    extreme()


@proves("cse-2021-2-cs-12")
def simplify():
    """The set laws, on every pair of small sets; one bar that stays gives a bare complement."""
    n = lambda s: U - s
    for r, l in product(SETS, repeat=2):
        assert n(n(r) | n(l)) == r & l and r | (l | n(l)) == U and (r & l) | (n(r) & l) == l
    assert all(n(U) | n(l) == n(l) and U & n(l) == n(l) for l in SETS)
    copies()


@proves("it-2006-cs-32", "it-2005-cs-4")
def two_extremes():
    """Everything and nothing in place of the regular language."""
    n = lambda s: U - s
    for l in SETS:
        assert l & U == l and l & frozenset() == frozenset()
        assert n(frozenset()) | n(l) == U and n(U) | n(l) == n(l)
    needs_stack()
    extreme()  # two context-free languages: the extremes look harmless and the intersection fails


@proves("cse-1996-a-33")
def only_the_meet():
    """Of concatenation, intersection and union only the intersection of two CFLs fails; with a regular one it is safe."""
    extreme()
    context_free({w for w in made(lambda n, m: abc(n, n, m), 2, 10) if w.count("c") % 2 == 0}, {"S": "XC", "X": "aXb|", "C": "ccC|"}, 10)


@proves("cse-2017-1-cs-38")
def both_conditions():
    """The two together give a^n b^n c^n. With a^2n b^n c^m only c* is left."""
    extreme()
    assert made(lambda n, m: abc(n, n, m), 2, 12) & made(lambda n, m: abc(2 * n, n, m), 2, 12) == {"c" * n for n in range(13)}


@proves("cse-2017-1-cs-37")
def outer_letters():
    """a^n c^m b^n and b^n c^m a^n share only c*. With a*c*b* all of the first one is shared."""
    one = Cfg({"S": "aSb|T", "T": "cT|"}).words(10)
    assert one & Cfg({"S": "bSa|T", "T": "cT|"}).words(10) == {"c" * n for n in range(11)}
    freer = Cfg({"S": "aS|Sb|T", "T": "cT|"}).words(9)
    assert low(one, 9) <= freer
    not_regular(lambda w: w == "a" * w.count("a") + "c" * w.count("c") + "b" * w.count("a"), lambda i: "a" * i, lambda i: "b" * i)


@proves("cse-2009-cs-40")
def nothing_after_c():
    """a^m b^m c is left. When the end shares the exponents, only c is left."""
    ordered = lambda w: w == "a" * w.count("a") + "b" * w.count("b") + "c" * w.count("c")
    kept = {w for w in made(lambda m, n: two(m, m) + "c" + two(n, n), 2, 13) if ordered(w)}
    assert kept == made(lambda m: two(m, m) + "c", 1, 13)
    context_free(kept, {"S": "Xc", "X": "aXb|"}, 13)
    not_regular(lambda w: w[-1:] == "c" and w[:-1] == two(len(w) // 2, len(w) // 2), lambda i: "a" * i, lambda i: "b" * i + "c")
    assert {w for w in made(lambda m, n: two(m, n) + "c" + two(n, m), 2, 13) if ordered(w)} == {"c"}


@proves("cse-2005-cs-55")
def both_pairs():
    """With n, m > 0 the intersection is a^n b^n c^n, n >= 1. a^n b^n and a^n b^2n share nothing for n > 0."""
    pos = lambda n, m: n and m
    assert made(lambda n, m: abc(n, n, m), 2, 12, pos) & made(lambda n, m: abc(n, m, m), 2, 12, pos) == made(lambda n: abc(n, n, n), 1, 12, lambda n: n)
    three_counts()
    assert not made(lambda n: two(n, n), 1, 30, lambda n: n) & made(lambda n: two(n, 2 * n), 1, 30, lambda n: n)


finish("08-context-free-or-not")
