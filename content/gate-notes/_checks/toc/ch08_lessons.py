"""Chapter 8: the rules, worked examples and proofs of the three lessons (tools in _lib08.py)."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib08 import Cfg, beaten, blocks, context_free, cuts, made, not_regular
from toclib import smallest, words

B, AB, ABC = "01", "ab", "abc"
rev = lambda w: w[::-1]
copy = lambda w: len(w) % 2 == 0 and w[: len(w) // 2] == w[len(w) // 2:]
abc = lambda i, j, k: "a" * i + "b" * j + "c" * k
prime = lambda n: n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))

# ── Lesson 1 ────────────────────────────────────────────────────────────────
# The table: a sum, nested pairs, crossing pairs, three counts, reverse, copy, equal steps, growing gaps
context_free(made(abc, 3, 10, lambda i, j, k: i + k == j), {"S": "XY", "X": "aXb|", "Y": "bYc|"}, 10)
context_free(made(lambda m, n: "a" * m + "b" * n + "c" * n + "d" * m, 2, 12), {"S": "aSd|X", "X": "bXc|"}, 12)
beaten(blocks("abcd", lambda i, j, k, l: i == k and j == l), lambda p: "a" * p + "b" * p + "c" * p + "d" * p)
beaten(blocks(ABC, lambda i, j, k: i == j == k), lambda p: abc(p, p, p))
context_free({w + rev(w) for w in words(AB, 4)}, {"S": "aSa|bSb|"}, 8)
beaten(copy, lambda p: ("0" * p + "1" * p) * 2, upto=8)
assert len(smallest("a", lambda w: len(w) % 3 == 2).delta) == 3
beaten(lambda w: set(w) <= {"a"} and int(len(w) ** 0.5) ** 2 == len(w), lambda p: "a" * (p + 1) ** 2)


# The rule "one linear condition is always context-free": one signed counter decides it, for every weight and sign
def score(w, syms, weights, holds):
    at, total = 0, 0
    for c in w:
        if syms.index(c) < at:
            return False
        at, total = syms.index(c), total + weights[syms.index(c)]
    return holds(total)


signs = [lambda t: t == 0, lambda t: t != 0, lambda t: t > 0, lambda t: t < 0]
for x in range(-2, 3):
    for y in range(-2, 3):
        for z in range(-2, 3):
            for holds in signs:
                rule = blocks(ABC, lambda i, j, k: holds(x * i + y * j + z * k))
                assert all(score(w, ABC, (x, y, z), holds) == rule(w) for w in words(ABC, 4))

rule = made(lambda i, j, k: "0" * i + "1" * j + "2" * k, 3, 9, lambda i, j, k: j <= i + 2 * k)  # ex-balance
context_free(rule, {"S": "XY", "X": "0X1|0X|", "Y": "1Y2|11Y2|Y2|"}, 9)
context_free(made(lambda m, n: "a" * m + "b" * (m + n) + "c" * n, 2, 12), {"S": "XY", "X": "aXb|", "Y": "bYc|"}, 12)  # ex-arcs
context_free(made(abc, 3, 12, lambda i, j, k: i == j and k <= 5), {"S": "XCCCCC", "X": "aXb|", "C": "c|"}, 12)  # ex-three
assert {w + w for w in words("a", 9)} == {"a" * n for n in range(0, 19, 2)}  # ex-copy
products = {i * j for i in range(2, 100) for j in range(2, 100)}
assert all((n in products) == (not prime(n)) for n in range(2, 200)) and not {0, 1} & products  # ex-lengths

# "not a copy": the cut in the proof, for every even string and every place where the halves differ
for s in words(AB, 10, 2):
    if len(s) % 2 == 0:
        n = len(s) // 2
        for i in range(1, n + 1):
            if s[i - 1] != s[n + i - 1]:
                cut = 2 * (i - 1) + 1
                P, Q = s[:cut], s[cut:]
                assert P[len(P) // 2] == s[i - 1] and Q[len(Q) // 2] == s[n + i - 1] and len(P) % 2 == len(Q) % 2 == 1

# ── Lesson 2 ────────────────────────────────────────────────────────────────
rule = blocks(ABC, lambda i, j, k: i == j and k <= i)  # ex-game: i = 0 without c in the window, i = 2 with c
for p in range(1, 7):
    for u, v, x, y, z in cuts(abc(p, p, p), p):
        i = 2 if "c" in v + y else 0
        assert not rule(u + v * i + x + y * i + z)
for p in range(1, 9):  # the proof for ww uses only i = 0
    for u, v, x, y, z in cuts(("0" * p + "1" * p) * 2, p):
        assert not copy(u + x + z)
assert all("a" * 1 + "a" * i + "c" + "bb" * i + "bb" in Cfg({"S": "aSbb|c"}).words(20) for i in range(5))  # ex-tree
assert "a" + "a" + "c" + "bb" + "bb" == "aacbbbb"
for k in range(1, 5):  # 2^(k-1) is the longest string without a repeated variable, and one grammar reaches it
    names = "SABC"[:k]
    longest = Cfg({v: (names[i + 1] * 2 if i + 1 < k else "a") for i, v in enumerate(names)}).words(20)
    assert max(map(len, longest)) == 2 ** (k - 1)

# ── Lesson 3 ────────────────────────────────────────────────────────────────
rule = lambda w: w.count("a") == w.count("c") and w.count("b") == w.count("d")  # ex-filter
filtered = {w for w in words("abcd", 8) if rule(w) and w == "".join(sorted(w))}
assert filtered == made(lambda m, n: "a" * m + "b" * n + "c" * m + "d" * n, 2, 8)
line = lambda ok: made(lambda i, j: "a" * i + "b" * j, 2, 30, ok)
assert line(lambda i, j: j == 2 * i) & line(lambda i, j: i == 2 * j) == {""}  # ex-overlap
for u in words(B, 8):  # ex-prefix
    assert u + rev(u) == rev(u + rev(u))
not_regular(lambda w: w == rev(w) and len(w) % 2 == 0, lambda i: "0" * i + "1", lambda i: "1" + "0" * i)

# The table, "reversal of a DCFL": {c w : w = a^i b^j ..} style pairs need the mark first. With the mark in front,
# 1 a^n b^n and 2 a^n b^2n is deterministic; reversed, the mark comes last and the two readings need two stacks.
front = made(lambda n: "1" + "a" * n + "b" * n, 1, 13) | made(lambda n: "2" + "a" * n + "b" * 2 * n, 1, 13)
context_free({rev(w) for w in front}, {"S": "X1|Y2", "X": "bXa|", "Y": "bbYa|"}, 13)

# L ∩ R for the figure's two machines: the pair (stack height, parity) decides it
for w in words(AB, 10):
    height, odd, seen, dead = 0, 0, False, False
    for c in w:
        dead |= (c == "a" and seen) or (c == "b" and height == 0)
        height, odd, seen = height + (1 if c == "a" else -1), odd ^ (c == "a"), seen or c == "b"
    both = not dead and height == 0 and not odd
    n = len(w) // 2
    assert both == (w == "a" * n + "b" * n and n % 2 == 0)
# ── Added in the second pass ────────────────────────────────────────────────
line = lambda ok: blocks(AB, ok)
assert len(smallest(AB, lambda w: line(lambda i, j: i * j % 2 == 0)(w), look=5).delta) >= 4  # ex-product: regular
assert all((m * n % 2 == 0) == (m % 2 == 0 or n % 2 == 0) for m in range(20) for n in range(20))
beaten(line(lambda i, j: j == i * i), lambda p: "a" * p + "b" * p * p, repeats=(0, 2, 3), upto=5)  # table and why-curve
for x in range(6):  # a line through (i, i^2) with step (x, y) meets the curve at most twice
    for y in range(40):
        if x + y:
            assert all(sum((i + t * x) ** 2 == i * i + t * y for t in range(60)) <= 2 for i in range(12))
for n in filter(prime, range(2, 60)):  # why-primes: i = n + 1 always gives a product
    assert all(not prime(n + n * k) and n + n * k == n * (1 + k) for k in range(1, n + 1))
loose = lambda w: (lambda e: w == "".join(c * n for c, n in zip("abcd", e)) and (e[0] == 0 or e[1] == e[2] == e[3]))([w.count(c) for c in "abcd"])
for w in words("abcd", 7, 1):  # fig-passes: the first symbol as v survives, and p = 1 is enough
    if loose(w):
        assert all(loose(w[0] * i + w[1:]) for i in (0, 2, 3, 4))
beaten(lambda w: w[:1] == "a" and w.count("a") == 1 and loose(w), lambda p: "a" + "b" * p + "c" * p + "d" * p)
differ = made(abc, 3, 9, lambda i, j, k: i != j or j != k)  # ex-not-dcfl
assert made(abc, 3, 9) - differ == made(lambda n: abc(n, n, n), 1, 9)
context_free(differ, {"S": "XC|YC|AZ|AW", "X": "aXb|aX|a", "Y": "aYb|Yb|b", "Z": "bZc|bZ|b", "W": "bWc|Wc|c", "A": "aA|", "C": "cC|"}, 9)
anbn = made(lambda n: "a" * n + "b" * n, 1, 24)  # ex-quotient
cutoff = {w[:len(w) - k] for w in anbn for k in range(len(w) + 1) if set(w[len(w) - k:]) <= {"b"}}
assert {w for w in cutoff if len(w) <= 10} == made(lambda n, k: "a" * n + "b" * k, 2, 10, lambda n, k: k <= n)
context_free(made(lambda n, k: "a" * n + "b" * k, 2, 10, lambda n, k: k <= n), {"S": "aSb|aS|"}, 10)
not_regular(line(lambda n, k: k <= n), lambda i: "a" * i, lambda i: "b" * i)
# homomorphism inside a grammar: the new grammar gives exactly the renamed strings; inverse of a -> 01, b -> 1 on 0^n 1^2n
for x in ("0", "1", "01", ""):
    for y in ("0", "1", "01", ""):
        assert Cfg({"S": f"{x}S{y}|"}).words(8) == {w for n in range(9) for w in [x * n + y * n] if len(w) <= 8}

print("chapter 8 lessons: rules, examples and proofs hold")
