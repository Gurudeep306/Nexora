"""Chapter 8: the folded worked examples of the three lessons, each answer worked out from its question (tools in _lib08.py).

ch08_tricks.py imports this file, and its finish() fails while an example has no proof here."""
import os
import sys
from itertools import product

sys.path.insert(0, os.path.dirname(__file__))
from _lib08 import Cfg, beaten, blocks, context_free, cuts, made, not_regular, survivor
from _tricks import proves
from toclib import smallest, words

B, AB, ABC, ABCD = "01", "ab", "abc", "abcd"
rev = lambda w: w[::-1]
prime = lambda n: n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))
two = lambda i, j: "a" * i + "b" * j
abc = lambda i, j, k: "a" * i + "b" * j + "c" * k
abcd = lambda i, j, k, l: abc(i, j, k) + "d" * l
equal2 = blocks(AB, lambda i, j: i == j)
equal3 = blocks(ABC, lambda i, j, k: i == j == k)
unary = lambda ok, c="a": (lambda w: set(w) <= {c} and ok(len(w)))
square = lambda n: int(n ** 0.5 + 0.5) ** 2 == n
starts = lambda lang: {w[:i] for w in lang for i in range(len(w) + 1)}
short = lambda s, n: {w for w in s if len(w) <= n}
anbn = lambda n: made(lambda k: two(k, k), 1, n)
U = frozenset(range(3))
SETS = [frozenset(x for x in U if m >> x & 1) for m in range(8)]

# ── One balance ─────────────────────────────────────────────────────────────


@proves("ex-more-twice")
def two_for_one():
    """a^i b^2i has a grammar, and no two prefixes a^i may share a state."""
    context_free(made(lambda n: two(n, 2 * n), 1, 12), {"S": "aSbb|"}, 12)
    not_regular(blocks(AB, lambda i, j: j == 2 * i), lambda i: "a" * i, lambda i: "b" * 2 * i)


@proves("ex-more-against-two")
def one_against_two():
    """0^i 1^j 2^k with i > j + k has a grammar, and one stack run without a choice decides it."""
    rule = blocks("012", lambda i, j, k: i > j + k)
    context_free({w for w in made(lambda i, j, k: "0" * i + "1" * j + "2" * k, 3, 9) if rule(w)}, {"S": "0S2|X", "X": "0X1|Z", "Z": "0Z|0"}, 9)
    for w in words("012", 8):
        last, height = 0, 0
        for c in map(int, w):
            if c < last or (c and not height):
                height = 0
                break
            last, height = c, height + (-1 if c else 1)
        assert (height > 0) == rule(w), w


@proves("ex-unequal-with-twos")
def not_equal_with_twos():
    """2i + k = 2j has a grammar, and one signed counter decides 2i + k != 2j and its complement."""
    uneven = lambda i, j, k: 2 * i + k != 2 * j
    context_free(made(abc, 3, 10, lambda i, j, k: not uneven(i, j, k)), {"S": "XW", "X": "aXb|", "W": "bWcc|"}, 10)
    for w in words(ABC, 7):
        order, score = 0, 0
        for c in w:
            order = 9 if ABC.index(c) < order else ABC.index(c)
            if order == 9:
                break
            score += (2, -2, 1)[order]
        assert (order < 9 and score != 0) == blocks(ABC, uneven)(w)


# ── Nested against crossing ─────────────────────────────────────────────────


@proves("ex-side-by-side")
def pairs_side_by_side():
    """a^n b^n c^m d^m has a grammar."""
    context_free(made(lambda n, m: abcd(n, n, m, m), 2, 12), {"S": "XY", "X": "aXb|", "Y": "cYd|"}, 12)


@proves("ex-outer-pair-only")
def outer_pair():
    """Only the a's and d's are equal: a grammar."""
    context_free(made(abcd, 4, 9, lambda i, j, k, l: i == l), {"S": "aSd|XY", "X": "bX|", "Y": "cY|"}, 9)


@proves("ex-chain-of-equals")
def one_block_two_partners():
    """i = k = l: every cut of a^p c^p d^p loses."""
    beaten(blocks(ABCD, lambda i, j, k, l: i == k == l), lambda p: abcd(p, 0, p, p))


@proves("ex-crossing-or")
def crossing_pairs():
    """With "or" there is a grammar. With "and" every cut of a^p b^p c^p d^p loses."""
    context_free(
        made(abcd, 4, 8, lambda i, j, k, l: i == k or j == l),
        {"S": "XD|AY", "X": "aXc|M", "M": "bM|", "D": "dD|", "A": "aA|", "Y": "bYd|N", "N": "cN|"}, 8,
    )
    beaten(blocks(ABCD, lambda i, j, k, l: i == k and j == l), lambda p: abcd(p, p, p, p))


# ── Three counts ────────────────────────────────────────────────────────────


@proves("ex-third-is-free")
def free_third_block():
    """a^n b^n c^m has a grammar."""
    context_free(made(lambda n, m: abc(n, n, m), 2, 12), {"S": "XC", "X": "aXb|", "C": "cC|"}, 12)


@proves("ex-bounded-n")
def limit_on_n():
    """n = 0 to 1000 gives 1001 strings, and a small limit already has its DFA."""
    assert len({abc(n, n, n) for n in range(1001)}) == 1001
    smallest(ABC, lambda w: w in ("", "abc"), look=4, verify=7)


@proves("ex-double-middle")
def fixed_ratio():
    """Every cut of a^p b^2p c^p loses, while a^m b^(m+n) c^n has a grammar."""
    beaten(blocks(ABC, lambda i, j, k: i == k and j == 2 * i), lambda p: abc(p, 2 * p, p))
    context_free(made(lambda m, n: abc(m, m + n, n), 2, 12), {"S": "XY", "X": "aXb|", "Y": "bYc|"}, 12)


# ── Copy, reverse ───────────────────────────────────────────────────────────


@proves("ex-odd-palindromes")
def all_palindromes():
    """The grammar of the example writes exactly the palindromes."""
    context_free({w for w in words(AB, 9) if w == rev(w)}, {"S": "aSa|bSb|a|b|"}, 9)


@proves("ex-short-copies")
def eight_copies():
    """Eight strings ww with |w| = 3, and a DFA for them."""
    copies = {w + w for w in words(AB, 3, 3)}
    assert len(copies) == 8
    smallest(AB, copies.__contains__, look=7, verify=9)


@proves("ex-three-mirrors")
def word_mirror_word():
    """Every short window of 0^p 1^2p 0^2p 1^p breaks w w^R w."""
    mirrors = lambda s: len(s) % 3 == 0 and (lambda w: s == w + rev(w) + w)(s[: len(s) // 3])
    beaten(mirrors, lambda p: "0" * p + "1" * 2 * p + "0" * 2 * p + "1" * p, upto=6)


# ── One letter ──────────────────────────────────────────────────────────────


@proves("ex-equal-steps")
def steps_of_three():
    """Lengths 2, 5, 8, ... need three states."""
    assert len(smallest("a", unary(lambda n: n >= 2 and n % 3 == 2)).delta) == 3


@proves("ex-powers-of-two")
def doubling_lengths():
    """From a power larger than p, no step of 1 to p reaches the next power."""
    beaten(unary(lambda n: n and n & (n - 1) == 0), lambda p: "a" * 2 ** (p + 1))
    for p in range(1, 40):
        n = next(2 ** k for k in range(20) if 2 ** k > p)
        assert all(n < n + s < 2 * n for s in range(1, p + 1))


@proves("ex-square-plus-free")
def square_and_free():
    """n squared plus a free m gives every length."""
    assert {n * n + m for n in range(30) for m in range(300)} >= set(range(300))


# ── A square, a power or a product ──────────────────────────────────────────


@proves("ex-straight-line")
def jump_on_a_line():
    """From (0, 0) the jump (1, 2) meets every point of j = 2i, as the grammar does."""
    assert {(k, 2 * k) for k in range(20)} == {(i, j) for i in range(20) for j in range(40) if j == 2 * i}
    context_free(made(two, 2, 12, lambda i, j: j == 2 * i), {"S": "aSbb|"}, 12)


@proves("ex-between-two-lines")
def one_or_two_each():
    """i <= j <= 2i has the grammar of the example."""
    context_free(made(two, 2, 12, lambda i, j: i <= j <= 2 * i), {"S": "aSb|aSbb|"}, 12)


@proves("ex-false-square")
def squares_cancel():
    """i^2 = j^2 means i = j for counts. Every cut loses for j = 2^i."""
    assert all((i * i == j * j) == (i == j) for i, j in product(range(30), repeat=2))
    beaten(blocks(AB, lambda i, j: j == 2 ** i), lambda p: two(p + 1, 2 ** (p + 1)), upto=5)


# ── The pumping game ────────────────────────────────────────────────────────

twice_ = lambda c: c[0] + c[1] * 2 + c[2] + c[3] * 2 + c[4]


@proves("ex-first-game")
def three_equal_blocks():
    """i = 2 beats every cut of a^p b^p c^p."""
    for p in range(1, 7):
        assert not any(equal3(twice_(c)) for c in cuts(abc(p, p, p), p))


@proves("ex-at-most-game")
def survivors_of_twice():
    """The only cuts that survive i = 2 have equally many a's and b's, and i = 0 beats them all."""
    rule = blocks(ABC, lambda i, j, k: i == j and k <= i)
    for p in range(1, 7):
        alive = [c for c in cuts(abc(p, p, p), p) if rule(twice_(c))]
        assert p < 2 or alive
        assert all(set(v) <= {"a"} and set(y) <= {"b"} and len(v) == len(y) for u, v, x, y, z in alive)
        assert not any(rule(u + x + z) for u, v, x, y, z in alive)


@proves("ex-climbing-game")
def climbing_counts():
    """i = 2 beats every cut with an a in it, i = 0 every other one."""
    climb = blocks(ABC, lambda i, j, k: i < j < k)
    for p in range(1, 7):
        assert climb(abc(p, p + 1, p + 2))
        for u, v, x, y, z in cuts(abc(p, p + 1, p + 2), p):
            i = 2 if "a" in v + y else 0
            assert not climb(u + v * i + x + y * i + z)


@proves("ex-square-game")
def next_square():
    """i = 2 beats every cut of a^p b^(p^2)."""
    for p in range(1, 6):
        assert not any(blocks(AB, lambda i, j: j == i * i)(twice_(c)) for c in cuts(two(p, p * p), p))


# ── Why it holds ────────────────────────────────────────────────────────────


@proves("ex-brackets-tree")
def brackets_in_pairs():
    """Each round of R adds one ( and one )."""
    assert Cfg({"S": "[R]", "R": "(R)|x"}).words(14) == {"[" + "(" * i + "x" + ")" * i + "]" for i in range(6)}


@proves("ex-one-side-empty")
def grows_on_one_side():
    """S -> aS | b writes a^i b."""
    assert Cfg({"S": "aS|b"}).words(9) == {"a" * i + "b" for i in range(9)}


@proves("ex-finite-or-not")
def loop_or_no_loop():
    """No new strings after length 6 without the loop. With C -> AB they keep coming."""
    rules = {"S": "AB|a", "A": "BC|b", "B": "CC|c", "C": "a"}
    assert Cfg(rules).words(20) == Cfg(rules).words(6)
    grown = [len(Cfg({**rules, "C": "a|AB"}).words(n)) for n in (4, 7, 10)]
    assert grown[0] < grown[1] < grown[2]


# ── When a language passes the lemma ────────────────────────────────────────


@proves("ex-one-letter-a-star")
def p_is_one():
    """For a* every string of length 1 or more has a cut that survives with p = 1."""
    assert all(survivor(unary(lambda n: True), "a" * n, 1) for n in range(1, 9))


@proves("ex-always-a-good-cut")
def first_symbol_is_harmless():
    """Repeating or dropping the first symbol never leaves the language."""
    rule = blocks(ABCD, lambda i, j, k, l: i == 0 or j == k == l)
    assert all(all(rule(w[0] * i + w[1:]) for i in range(5)) for w in words(ABCD, 6, 1) if rule(w))


@proves("ex-prime-behind-a")
def hidden_primes():
    """The first symbol is harmless, and with the a pinned the prime lengths remain, where every cut loses."""
    rule = blocks(AB, lambda i, q: i == 0 or prime(q))
    assert all(all(rule(w[0] * i + w[1:]) for i in range(5)) for w in words(AB, 10, 1) if rule(w))
    assert {w[1:] for w in words(AB, 12) if rule(w) and w[:1] == "a" and set(w[1:]) <= {"b"}} == {"b" * n for n in range(12) if prime(n)}
    beaten(unary(prime, "b"), lambda p: "b" * next(n for n in range(p + 2, 99) if prime(n)), repeats=range(0, 60))


# ── Closure ─────────────────────────────────────────────────────────────────


@proves("ex-three-in-one")
def three_safe_steps():
    """(L1 u L2) L3* with the rules of the example, for three sample languages."""
    first = anbn(8) | made(lambda n: "b" * n + "a" * n, 1, 8)
    runs = {""}
    for _ in range(4):
        runs |= {x + "c" * n + "d" * n for x in runs for n in range(1, 5) if len(x) + 2 * n <= 8}
    context_free({x + y for x in first for y in runs if len(x + y) <= 8}, {"S": "XY", "X": "P|Q", "P": "aPb|", "Q": "bQa|", "Y": "RY|", "R": "cRd|"}, 8)


@proves("ex-hidden-intersection")
def de_morgan():
    """The expression is the intersection, and a^n b^n c^m with a^m b^n c^n leaves three equal counts."""
    assert all(U - ((U - l) | (U - r)) == l & r for l, r in product(SETS, repeat=2))
    assert made(lambda n, m: abc(n, n, m), 2, 12) & made(lambda n, m: abc(m, n, n), 2, 12) == made(lambda n: abc(n, n, n), 1, 12)
    beaten(equal3, lambda p: abc(p, p, p))


@proves("ex-symmetric-difference")
def exactly_one():
    """With R = every string, the expression is the complement."""
    assert all((l - U) | (U - l) == U - l for l in SETS)


# ── Deterministic languages ─────────────────────────────────────────────────


@proves("ex-swap-by-hand")
def swapped_answers():
    """One run without a choice decides a^n b^n, so the swapped machine accepts exactly the rest, ba and aab included."""
    def run(w):
        height, seen = 0, False
        for c in w:
            if (c == "a" and seen) or (c == "b" and not height):
                return False
            seen |= c == "b"
            height += 1 if c == "a" else -1
        return height == 0
    assert all(run(w) == equal2(w) for w in words(AB, 11))
    assert not run("ba") and not run("aab")


@proves("ex-union-with-regular")
def union_by_complements():
    """L u R is the complement of the intersection of the complements."""
    assert all(l | r == U - ((U - l) & (U - r)) for l, r in product(SETS, repeat=2))


@proves("ex-mark-first")
def mark_in_front():
    """With the mark first, one run without a choice decides the language. Both unions have a grammar."""
    def marked(s):
        if s[:1] not in ("1", "2"):
            return False
        height, seen = 0, False
        for c in s[1:]:
            if c not in AB or (c == "a" and seen):
                return False
            seen |= c == "b"
            height += int(s[0]) if c == "a" else -1
            if height < 0:
                return False
        return height == 0

    front = made(lambda n: "1" + two(n, n), 1, 9) | made(lambda n: "2" + two(n, 2 * n), 1, 9)
    back = made(lambda n: two(n, n) + "1", 1, 9) | made(lambda n: two(n, 2 * n) + "2", 1, 9)
    assert {s for s in words("12ab", 7) if marked(s)} == short(front, 7)
    context_free(front, {"S": "1X|2Y", "X": "aXb|", "Y": "aYbb|"}, 9)
    context_free(back, {"S": "X1|Y2", "X": "aXb|", "Y": "aYbb|"}, 9)


# ── With a regular language ─────────────────────────────────────────────────


@proves("ex-even-number")
def even_blocks():
    """a^n b^n with an even n is a^2n b^2n: a grammar, and no finite memory."""
    assert {w for w in anbn(16) if w.count("a") % 2 == 0} == made(lambda n: two(2 * n, 2 * n), 1, 16)
    context_free(made(lambda n: two(2 * n, 2 * n), 1, 16), {"S": "aaSbb|"}, 16)
    not_regular(lambda w: equal2(w) and w.count("a") % 2 == 0, lambda i: "a" * 2 * i, lambda i: "b" * 2 * i)


@proves("ex-remove-a-few")
def without_two_strings():
    """a^n b^n without ab and aabb has a grammar, and no finite memory."""
    context_free(anbn(14) - {"ab", "aabb"}, {"S": "aaaXbbb|", "X": "aXb|"}, 14)
    not_regular(lambda w: equal2(w) and w not in ("ab", "aabb"), lambda i: "a" * (i + 3), lambda i: "b" * (i + 3))


@proves("ex-filter-any-order")
def sorted_by_a_filter():
    """Equal counts in the order a, b, c are a^n b^n c^n, where every cut loses. Two letters have a grammar."""
    count3 = lambda w: w.count("a") == w.count("b") == w.count("c")
    assert all((count3(w) and w == "".join(sorted(w))) == equal3(w) for w in words(ABC, 9))
    beaten(equal3, lambda p: abc(p, p, p))
    context_free({w for w in words(AB, 8) if w.count("a") == w.count("b")}, {"S": "aSbS|bSaS|"}, 8)


# ── Intersections and unions ────────────────────────────────────────────────

pairs = lambda ok: made(two, 2, 14, ok)


@proves("ex-two-inequalities")
def at_most_and_at_least():
    """i <= j together with i >= j is i = j."""
    assert pairs(lambda i, j: i <= j) & pairs(lambda i, j: i >= j) == anbn(14)


@proves("ex-union-fills-all")
def everything_in_order():
    """Equal together with unequal is a*b*, and neither part is regular."""
    assert pairs(lambda i, j: i == j) | pairs(lambda i, j: i != j) == pairs(lambda i, j: True)
    for rule in (equal2, blocks(AB, lambda i, j: i != j)):
        not_regular(rule, lambda i: "a" * i, lambda i: "b" * i)


@proves("ex-limit-on-one")
def limit_reaches_n():
    """At most two b's leave n = 0, 1, 2: a DFA exists."""
    small = made(lambda n, m: abc(n, n, m), 2, 10) & made(abc, 3, 10, lambda i, j, k: j <= 2)
    assert small == {x + "c" * m for x in ("", "ab", "aabb") for m in range(11) if len(x) + m <= 10}
    smallest(ABC, lambda w: w.rstrip("c") in ("", "ab", "aabb"), look=5, verify=8)


# ── Prefixes ────────────────────────────────────────────────────────────────


@proves("ex-prefix-of-blocks")
def starts_of_blocks():
    """The prefixes of a^n b^n are a^i b^j with j <= i: a grammar, and no finite memory."""
    assert short(starts(anbn(20)), 9) == made(two, 2, 9, lambda i, j: j <= i)
    context_free(made(two, 2, 9, lambda i, j: j <= i), {"S": "aSb|aS|"}, 9)
    not_regular(blocks(AB, lambda i, j: j <= i), lambda i: "a" * i, lambda i: "b" * i)


@proves("ex-prefix-finite")
def five_prefixes():
    """The prefixes of ab and ba."""
    assert starts({"ab", "ba"}) == {"", "a", "b", "ab", "ba"}


@proves("ex-prefix-with-marker")
def starts_with_marker():
    """The prefixes of w c w^R as the answer describes them: a grammar, and no finite memory."""
    marker = lambda s: set(s) <= set(B) if "c" not in s else (lambda w, x: "c" not in x and rev(w).startswith(x))(*s.split("c", 1))
    assert short(starts({w + "c" + rev(w) for w in words(B, 7)}), 6) == {s for s in words("01c", 6) if marker(s)}
    context_free({s for s in words("01c", 6) if marker(s)}, {"S": "X|Q", "X": "0X|1X|", "Q": "0Q|1Q|P", "P": "0P0|1P1|c"}, 6)
    not_regular(marker, lambda i: "0" * i + "1c1", lambda i: "0" * i)


# ── Renaming, quotient ──────────────────────────────────────────────────────

h = lambda w, m: "".join(m[c] for c in w)


@proves("ex-write-the-image")
def image_of_blocks():
    """h(a^n b^n) = (01)^n 1^n: a grammar, and no finite memory."""
    assert h("aabb", {"a": "01", "b": "1"}) == "010111"
    image = {h(two(n, n), {"a": "01", "b": "1"}) for n in range(9)}
    assert image == {"01" * n + "1" * n for n in range(9)}
    context_free(short(image, 12), {"S": "01S1|"}, 12)
    not_regular(image.__contains__, lambda i: "01" * i, lambda i: "1" * i, size=8)


@proves("ex-inverse-image")
def read_backwards():
    """h(w) is a^n b^n exactly for w = 0^n 1^2n."""
    assert {w for w in words(B, 9) if equal2(h(w, {"0": "aa", "1": "b"}))} == made(lambda n: "0" * n + "1" * 2 * n, 1, 9)


@proves("ex-quotient-at-least-one")
def one_b_or_more():
    """a^n b^n with one b or more cut off is a^n b^k with k < n."""
    rest = {w[:-k] for w in anbn(40) for k in range(1, len(w) // 2 + 1)}
    assert short(rest, 12) == made(two, 2, 12, lambda i, j: j < i) and "" not in rest and "ab" not in rest
