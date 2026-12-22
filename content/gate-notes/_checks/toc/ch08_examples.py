"""Chapter 8: the extra worked examples of the three lessons, each answer worked out from its question (tools in _lib08.py)."""
import os
import sys
from itertools import product

sys.path.insert(0, os.path.dirname(__file__))
from _lib08 import Cfg, beaten, blocks, context_free, cuts, made, not_regular, survivor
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

# ── One balance ─────────────────────────────────────────────────────────────
context_free(made(lambda n: two(n, 2 * n), 1, 12), {"S": "aSbb|"}, 12)
not_regular(blocks(AB, lambda i, j: j == 2 * i), lambda i: "a" * i, lambda i: "b" * 2 * i)
context_free(made(lambda i, j, k: "0" * i + "1" * j + "2" * k, 3, 9, lambda i, j, k: i > j + k), {"S": "0S2|X", "X": "0X1|Z", "Z": "0Z|0"}, 9)
uneven = lambda i, j, k: 2 * i + k != 2 * j
context_free(made(abc, 3, 10, lambda i, j, k: not uneven(i, j, k)), {"S": "XW", "X": "aXb|", "W": "bWcc|"}, 10)
for w in words(ABC, 7):  # one signed counter, one run
    order, score = 0, 0
    for c in w:
        order = 9 if ABC.index(c) < order else ABC.index(c)
        if order == 9:
            break
        score += (2, -2, 1)[order]
    assert (order < 9 and score != 0) == blocks(ABC, uneven)(w)

# ── Nested against crossing ─────────────────────────────────────────────────
context_free(made(lambda n, m: abcd(n, n, m, m), 2, 12), {"S": "XY", "X": "aXb|", "Y": "cYd|"}, 12)
context_free(made(abcd, 4, 9, lambda i, j, k, l: i == l), {"S": "aSd|XY", "X": "bX|", "Y": "cY|"}, 9)
beaten(blocks(ABCD, lambda i, j, k, l: i == k == l), lambda p: abcd(p, 0, p, p))
context_free(
    made(abcd, 4, 8, lambda i, j, k, l: i == k or j == l),
    {"S": "XD|AY", "X": "aXc|M", "M": "bM|", "D": "dD|", "A": "aA|", "Y": "bYd|N", "N": "cN|"}, 8,
)

# ── Three counts ────────────────────────────────────────────────────────────
context_free(made(lambda n, m: abc(n, n, m), 2, 12), {"S": "XC", "X": "aXb|", "C": "cC|"}, 12)
assert len({abc(n, n, n) for n in range(1001)}) == 1001
beaten(blocks(ABC, lambda i, j, k: i == k and j == 2 * i), lambda p: abc(p, 2 * p, p))
context_free(made(lambda m, n: abc(m, m + n, n), 2, 12), {"S": "XY", "X": "aXb|", "Y": "bYc|"}, 12)

# ── Copy, reverse ───────────────────────────────────────────────────────────
context_free({w for w in words(AB, 9) if w == rev(w)}, {"S": "aSa|bSb|a|b|"}, 9)
assert len({w + w for w in words(AB, 3, 3)}) == 8
mirrors = lambda s: len(s) % 3 == 0 and (lambda w: s == w + rev(w) + w)(s[: len(s) // 3])
beaten(mirrors, lambda p: "0" * p + "1" * 2 * p + "0" * 2 * p + "1" * p, upto=6)

# ── One letter ──────────────────────────────────────────────────────────────
assert len(smallest("a", unary(lambda n: n >= 2 and n % 3 == 2)).delta) == 3
beaten(unary(lambda n: n and n & (n - 1) == 0), lambda p: "a" * 2 ** (p + 1))
for p in range(1, 40):  # from a power larger than p, no step of 1 .. p reaches the next one
    n = next(2 ** k for k in range(20) if 2 ** k > p)
    assert all(n < n + s < 2 * n for s in range(1, p + 1))
assert {n * n + m for n in range(30) for m in range(300)} >= set(range(300))

# ── A square, a power or a product ──────────────────────────────────────────
context_free(made(two, 2, 12, lambda i, j: i <= j <= 2 * i), {"S": "aSb|aSbb|"}, 12)
assert all((i * i == j * j) == (i == j) for i, j in product(range(30), repeat=2))
beaten(blocks(AB, lambda i, j: j == 2 ** i), lambda p: two(p + 1, 2 ** (p + 1)), upto=5)

# ── The pumping game ────────────────────────────────────────────────────────
for p in range(1, 7):
    assert all(not equal3(u + v * 2 + x + y * 2 + z) for u, v, x, y, z in cuts(abc(p, p, p), p))
    atmost, climb = blocks(ABC, lambda i, j, k: i == j and k <= i), blocks(ABC, lambda i, j, k: i < j < k)
    twice = [c for c in cuts(abc(p, p, p), p) if atmost(c[0] + c[1] * 2 + c[2] + c[3] * 2 + c[4])]
    assert all(set(v) <= {"a"} and set(y) <= {"b"} and len(v) == len(y) for u, v, x, y, z in twice)  # the only cuts that survive i = 2
    assert (p < 2 or twice) and not any(atmost(u + x + z) for u, v, x, y, z in twice)
    for u, v, x, y, z in cuts(abc(p, p + 1, p + 2), p):
        i = 2 if "a" in v + y else 0
        assert not climb(u + v * i + x + y * i + z)
    if p < 6:
        curve = blocks(AB, lambda i, j: j == i * i)
        assert all(not curve(u + v * 2 + x + y * 2 + z) for u, v, x, y, z in cuts(two(p, p * p), p))

# ── Why it holds ────────────────────────────────────────────────────────────
inside = Cfg({"S": "[R]", "R": "(R)|x"}).words(14)
assert all("[" + "(" * i + "x" + ")" * i + "]" in inside for i in range(6))
assert Cfg({"S": "aS|b"}).words(9) == {"a" * i + "b" for i in range(9)}
rules = {"S": "AB|a", "A": "BC|b", "B": "CC|c", "C": "a"}
assert Cfg(rules).words(20) == Cfg(rules).words(6)
grown = [len(Cfg({**rules, "C": "a|AB"}).words(n)) for n in (4, 7, 10)]
assert grown[0] < grown[1] < grown[2]

# ── When a language passes the lemma ────────────────────────────────────────
assert all(survivor(unary(lambda n: True), "a" * n, 1) for n in range(1, 9))
loose = blocks(ABCD, lambda i, j, k, l: i == 0 or j == k == l)
assert all(all(loose(w[0] * i + w[1:]) for i in range(5)) for w in words(ABCD, 6, 1) if loose(w))
hidden = blocks(AB, lambda i, q: i == 0 or prime(q))
assert all(all(hidden(w[0] * i + w[1:]) for i in range(5)) for w in words(AB, 10, 1) if hidden(w))
beaten(unary(prime, "b"), lambda p: "b" * next(n for n in range(p + 2, 99) if prime(n)), repeats=range(0, 60))

# ── Closure ─────────────────────────────────────────────────────────────────
U = frozenset(range(3))
SETS = [frozenset(x for x in U if m >> x & 1) for m in range(8)]
assert all(U - ((U - l) | (U - r)) == l & r for l, r in product(SETS, repeat=2))
assert all((l - U) | (U - l) == U - l for l in SETS)
assert all(l | r == U - ((U - l) & (U - r)) for l, r in product(SETS, repeat=2))
# (L1 ∪ L2) L3* with the rules of the example
first = made(lambda n: two(n, n), 1, 8) | made(lambda n: "b" * n + "a" * n, 1, 8)
runs = {""}
for _ in range(4):
    runs |= {x + "c" * n + "d" * n for x in runs for n in range(1, 5) if len(x) + 2 * n <= 8}
context_free({x + y for x in first for y in runs if len(x + y) <= 8}, {"S": "XY", "X": "P|Q", "P": "aPb|", "Q": "bQa|", "Y": "RY|", "R": "cRd|"}, 8)
assert not equal2("ba") and not equal2("aab")


def marked(s):
    """1 a^n b^n or 2 a^n b^2n, read once with one choice at every moment."""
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


front = made(lambda n: "1" + two(n, n), 1, 8) | made(lambda n: "2" + two(n, 2 * n), 1, 8)
assert {s for s in words("12ab", 7) if marked(s)} == {s for s in front if len(s) <= 7}

# ── With a regular language ─────────────────────────────────────────────────
assert {w for w in made(lambda n: two(n, n), 1, 16) if w.count("a") % 2 == 0} == made(lambda n: two(2 * n, 2 * n), 1, 16)
not_regular(lambda w: equal2(w) and w.count("a") % 2 == 0, lambda i: "a" * 2 * i, lambda i: "b" * 2 * i)
context_free(made(lambda n: two(n, n), 1, 14) - {"ab", "aabb"}, {"S": "aaaXbbb|", "X": "aXb|"}, 14)
not_regular(lambda w: equal2(w) and w not in ("ab", "aabb"), lambda i: "a" * (i + 3), lambda i: "b" * (i + 3))
count3 = lambda w: w.count("a") == w.count("b") == w.count("c")
assert all((count3(w) and w == "".join(sorted(w))) == equal3(w) for w in words(ABC, 9))
beaten(equal3, lambda p: abc(p, p, p))

# ── Intersections and unions ────────────────────────────────────────────────
pairs = lambda ok: made(two, 2, 14, ok)
assert pairs(lambda i, j: i <= j) & pairs(lambda i, j: i >= j) == made(lambda n: two(n, n), 1, 14)
assert pairs(lambda i, j: i == j) | pairs(lambda i, j: i != j) == pairs(lambda i, j: True)
small = made(lambda n, m: abc(n, n, m), 2, 10) & made(abc, 3, 10, lambda i, j, k: j <= 2)
assert small == {x + "c" * m for x in ("", "ab", "aabb") for m in range(11) if len(x) + m <= 10}
smallest(ABC, lambda w: w.rstrip("c") in ("", "ab", "aabb"), look=5, verify=8)

# ── Prefixes ────────────────────────────────────────────────────────────────
starts = lambda lang: {w[:i] for w in lang for i in range(len(w) + 1)}
short = lambda s, n: {w for w in s if len(w) <= n}
assert short(starts(made(lambda n: two(n, n), 1, 20)), 9) == made(two, 2, 9, lambda i, j: j <= i)
assert starts({"ab", "ba"}) == {"", "a", "b", "ab", "ba"}
marker = lambda s: set(s) <= set(B) if "c" not in s else (lambda w, x: "c" not in x and rev(w).startswith(x))(*s.split("c", 1))
assert short(starts({w + "c" + rev(w) for w in words(B, 7)}), 6) == {s for s in words("01c", 6) if marker(s)}
context_free({s for s in words("01c", 6) if marker(s)}, {"S": "X|Q", "X": "0X|1X|", "Q": "0Q|1Q|P", "P": "0P0|1P1|c"}, 6)
not_regular(marker, lambda i: "0" * i + "1c1", lambda i: "0" * i)

# ── Renaming, quotient ──────────────────────────────────────────────────────
h = lambda w, m: "".join(m[c] for c in w)
assert h("aabb", {"a": "01", "b": "1"}) == "010111"
image = {"01" * n + "1" * n for n in range(9)}
not_regular(image.__contains__, lambda i: "01" * i, lambda i: "1" * i, size=8)
assert {w for w in words(B, 9) if equal2(h(w, {"0": "aa", "1": "b"}))} == made(lambda n: "0" * n + "1" * 2 * n, 1, 9)
rest = {w[:-k] for w in made(lambda n: two(n, n), 1, 40) for k in range(1, len(w) // 2 + 1)}
assert short(rest, 12) == made(two, 2, 12, lambda i, j: j < i) and "" not in rest and "ab" not in rest
print("chapter 8: 47 extra examples hold")
