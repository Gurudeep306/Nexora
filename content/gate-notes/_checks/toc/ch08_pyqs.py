"""
Chapter 8: every past question's key worked out again, and compared with the bank.

"Context-free" is shown with a grammar that gives exactly the language, "not context-free" by winning the
pumping game against every cut, "regular" with a machine and "not regular" with ever more needed states.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib08 import Cfg, beaten, blocks, context_free, made, not_regular, picks
from toclib import bank, smallest, words

B, AB = "01", "ab"
got = {}
rev = lambda w: w[::-1]
prime = lambda n: n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))
copy = lambda w: len(w) % 2 == 0 and w[: len(w) // 2] == w[len(w) // 2:]

# ── Languages that several questions share ──────────────────────────────────
abc_equal = blocks("abc", lambda i, j, k: i == j == k)
beaten(abc_equal, lambda p: "a" * p + "b" * p + "c" * p)
beaten(copy, lambda p: "0" * p + "1" * p + "0" * p + "1" * p)
context_free(made(lambda n: "a" * n + "b" * n, 1, 12), {"S": "aSb|"}, 12)
not_regular(blocks("ab", lambda i, j: i == j), lambda i: "a" * i, lambda i: "b" * i)
double = blocks("abc", lambda i, j, k: i == j and k == 2 * i)
beaten(double, lambda p: "a" * p + "b" * p + "c" * 2 * p)
primes = lambda w: set(w) <= {"a"} and prime(len(w))
beaten(primes, lambda p: "a" * next(n for n in range(p + 2, 99) if prime(n)), repeats=range(0, 60))
left = made(lambda n, m: "a" * n + "b" * n + "c" * m, 2, 10)
right = made(lambda n, m: "a" * m + "b" * n + "c" * n, 2, 10)
context_free(left, {"S": "XC", "X": "aXb|", "C": "cC|"}, 10)
context_free(right, {"S": "AX", "X": "bXc|", "A": "aA|"}, 10)
assert left & right == made(lambda n: "a" * n + "b" * n + "c" * n, 1, 10)

# ── Lesson 1: one balance ───────────────────────────────────────────────────
context_free(made(lambda m, n: "a" * m + "b" * n + "c" * (m + n), 2, 12, lambda m, n: m and n), {"S": "aSc|aXc", "X": "bXc|bc"}, 12)
not_regular(blocks("abc", lambda m, n, k: m and n and k == m + n), lambda i: "a" * (i + 1) + "b", lambda i: "c" * (i + 2))
got["cse-2004-cs-87"] = "B"

one = made(lambda i, k: "a" * i + "b" * i + "c" * k, 2, 12, lambda i, k: k >= 1)
two = made(lambda i: "a" * i + "b" * 2 * i, 1, 12)
context_free(one, {"S": "XC", "X": "aXb|", "C": "cC|c"}, 12)  # so A is wrong
context_free(two, {"S": "aSbb|"}, 12)
context_free(one | two, {"S": "XC|Y", "X": "aXb|", "C": "cC|c", "Y": "aYbb|"}, 12)  # so C is wrong
assert not one & two
not_regular(blocks("abc", lambda i, j, k: i == j and k), lambda i: "a" * i, lambda i: "b" * i + "c")


def dpda(w):  # a^i b^2i with one choice at every moment: push two for an a, pop one for a b. So D is wrong
    stack, seen_b = 0, False
    for c in w:
        if c == "a" and seen_b or c == "b" and not stack:
            return False
        seen_b, stack = c == "b", stack + (2 if c == "a" else -1)
    return stack == 0


assert all(dpda(w) == (w in two) for w in words(AB, 12))
got["it-2008-it-33"] = "B"

zeros = lambda ok: made(lambda i, j: "0" * i + "1" * j, 2, 12, ok)
context_free(zeros(lambda i, j: i != j), {"S": "0S1|X|Y", "X": "0X|0", "Y": "1Y|1"}, 12)
context_free(zeros(lambda i, j: i == j), {"S": "0S1|"}, 12)
context_free(zeros(lambda i, j: i == 2 * j + 1), {"S": "00S1|0"}, 12)
context_free(zeros(lambda i, j: i != 2 * j), {"S": "00S1|X|Y|0Y", "X": "0X|0", "Y": "1Y|1"}, 12)
got["cse-2010-cs-40"] = "D"

three = made(lambda p, q, r: "0" * p + "1" * q + "0" * r, 3, 10)
unequal = made(lambda p, q, r: "0" * p + "1" * q + "0" * r, 3, 10, lambda p, q, r: p != r)
context_free(unequal, {"S": "0S0|XM|MX", "X": "0X|0", "M": "1M|"}, 10)  # A; and B, as the second lies inside the first
assert unequal <= three
smallest(B, lambda w: w not in three)  # the complement of the first is regular, so D is false; C holds: membership is decidable
got["cse-2013-cs-32"] = "D"

# ── Lesson 1: nested against crossing ───────────────────────────────────────
pos = lambda m, n: m and n
context_free(made(lambda m, n: "a" * m + "b" * n + "a" * n + "b" * m, 2, 12, pos), {"S": "aSb|aXb", "X": "bXa|ba"}, 12)
crossed = made(lambda m, n: "a" * m + "b" * n + "a" * m + "b" * n, 2, 80, pos)
beaten(crossed.__contains__, lambda p: ("a" * p + "b" * p) * 2)
context_free(made(lambda n: "a" * (2 * n + 1) + "b" * n, 1, 13), {"S": "aaSb|a"}, 13)
got["cse-2015-3-cs-32"] = "B"

four = lambda ok, n=10: made(lambda i, j, k, l: "a" * i + "b" * j + "c" * k + "d" * l, 4, n, ok)
SUM = four(lambda i, j, k, l: i + k == j + l)

def context_free_union(language, grammars, n):
    """The same, with the language written as a union of grammars."""
    assert language == set().union(*(Cfg(g).words(n) for g in grammars))


context_free_union(SUM, [{"S": "aSd|XY", "X": "aXb|", "Y": "cYd|"}, {"S": "XEY", "X": "aXb|", "Y": "cYd|", "E": "bEc|"}], 10)
side = {"S": "XY", "X": "aXb|", "Y": "cYd|"}
context_free(four(lambda i, j, k, l: i == j and k == l), side, 10)
beaten(blocks("abcd", lambda i, j, k, l: i == j == k and k != l), lambda p: "a" * p + "b" * p + "c" * p)
beaten(blocks("abcd", lambda i, j, k, l: i * j == k + l), lambda p: "a" * p + "b" * p + "c" * p * p)
got["cse-2018-cs-35"] = "B"

both = [w for w in words(AB, 5)]
context_free({w + rev(w) for w in words(AB, 4)}, {"S": "aSa|bSb|"}, 8)
context_free({w + "a" * n + "b" * n + rev(w) for w in both for n in range(5)}, {"S": "aSa|bSb|X", "X": "aXb|"}, 8)


def crossing_word(s):  # w a^n w^R b^n
    return any(
        s.endswith("b" * n) and (len(s) - 2 * n) % 2 == 0 and (w := s[: (len(s) - 2 * n) // 2]) + "a" * n + rev(w) + "b" * n == s
        for n in range(len(s) // 2 + 1)
    )


beaten(crossing_word, lambda p: "b" + "a" * p + "b" + "a" * p + "b" + "a" * p + "b" + "b" * p)
context_free(made(lambda n, t: "a" * n + "b" * (t * n), 2, 12, lambda n, t: t in (1, 3, 5) or n == 0), {"S": "X|Y|Z", "X": "aXb|", "Y": "aYbbb|", "Z": "aZbbbbb|"}, 12)
got["cse-2019-cs-31"] = "C"


def two_words(s):  # w x w^R x^R
    n = len(s) // 2
    return len(s) % 2 == 0 and any(s[:i] + s[i:n] + rev(s[:i]) + rev(s[i:n]) == s for i in range(n + 1))


beaten(two_words, lambda p: "0" * p + "1" * p + "0" * p + "1" * p)
short = list(words(B, 4))
even = {w + rev(w) for w in short}
context_free({x + y for x in even for y in even}, {"S": "XX", "X": "0X0|1X1|"}, 8)
assert {w + x + rev(w) for w in short for x in words(B, 8)} >= set(words(B, 8))  # w may be empty: every string
context_free({w + x + rev(x) + rev(w) for w in short for x in short}, {"S": "0S0|1S1|"}, 8)
got["cse-2021-2-cs-41"] = "B; C; D"

beaten(blocks("abcd", lambda i, j, k, l: i == k and j == l), lambda p: "a" * p + "b" * p + "c" * p + "d" * p)
context_free(four(lambda i, j, k, l: i == l and j == k), {"S": "aSd|X", "X": "bXc|"}, 10)
context_free(four(lambda i, j, k, l: i + j == k + l), {"S": "aSd|X|Y", "X": "aXc|E", "Y": "bYd|E", "E": "bEc|"}, 10)
got["cse-2026-2-cs-38"] = "A; C; D"

# ── Lesson 1: three counts ──────────────────────────────────────────────────
context_free(made(lambda n, m: "0" * (n + m) + "1" * n + "0" * m, 2, 12), {"S": "0S0|X", "X": "0X1|"}, 12)
beaten(made(lambda n, m: "0" * (n + m) + "1" * (n + m) + "0" * m, 2, 60).__contains__, lambda p: "0" * p + "1" * p + "0" * p)
beaten(made(lambda n: "0" * n + "1" * n + "0" * n, 1, 90).__contains__, lambda p: "0" * p + "1" * p + "0" * p)
got["cse-2006-cs-19"] = "D"

smallest(B, lambda w: "10" not in w)  # 0^p 1^q is regular, 0^p 1^p has the grammar above, 0^p 1^p 0^p was just beaten
got["cse-2011-cs-26"] = "C"

beaten(blocks("abc", lambda i, j, k: i == j and k == 2 * i and i), lambda p: "a" * p + "b" * p + "c" * 2 * p)
got["cse-2016-2-cs-43"] = "B"  # the first language is the one of 2004

beaten(blocks("abc", lambda i, j, k: i == j and i and k > i), lambda p: "a" * p + "b" * p + "c" * (p + 1))
got["cse-2025-1-cs-35"] = "C"

# ── Lesson 1: copies ────────────────────────────────────────────────────────
# A name declared and used again is w c w. Names of any length are regular, and nested statements are brackets
beaten(lambda s: s.count("c") == 1 and s.split("c")[0] == s.split("c")[1], lambda p: "0" * p + "1" * p + "c" + "0" * p + "1" * p)
smallest("x1", lambda w: w[:1] == "x")
got["cse-1994-a-18"] = "C"



def inner(s):  # w x y x with all four parts non-empty
    n = len(s)
    return any(s[-k:] == s[i:i + k] for k in range(1, n) for i in range(1, n - 2 * k))


smallest(B, inner, look=5, verify=11)
halves = {w for w in words(AB, 8) if len(w) % 2 == 0 and not copy(w)}
context_free(halves, {"S": "PQ|QP", "P": "aPa|aPb|bPa|bPb|a", "Q": "aQa|aQb|bQa|bQb|b"}, 8)
got["cse-2020-cs-32"] = "A"

context_free({w for w in words(AB, 8) if not copy(w)}, {"S": "PQ|QP|P|Q", "P": "aPa|aPb|bPa|bPb|a", "Q": "aQa|aQb|bQa|bQb|b"}, 8)


def counter(w, up, down, free, order):
    """One counter, one choice at every moment: the letters come in this order and up/down must balance."""
    n, at = 0, 0
    for c in w:
        if order.index(c) < at or c == down and not n:
            return False
        at, n = order.index(c), n + (c == up) - (c == down)
        if c == free and up < free and n:
            return False
    return n == 0


for w in words("abc", 8):
    assert counter(w, "a", "b", "c", "abc") == (w in left) and counter(w, "b", "c", "a", "abc") == (w in right)
true = {
    "A": True,  # copies are beaten, and both others have a deterministic counter
    "B": False,
    "C": False,  # their intersection is a^n b^n c^n
    "D": False,  # the grammar just above gives the complement
}
got["cse-2022-cs-38"] = ",".join(k for k, v in true.items() if not v)

# ── Lesson 1: lengths ───────────────────────────────────────────────────────
got["cse-2008-cs-9"] = "D"
context_free(made(lambda n, m: "a" * n + "b" * m + "c" * 2 * m, 2, 12), {"S": "AX", "A": "aA|", "X": "bXcc|"}, 12)  # so II is wrong
assert all(counter(w, "a", "b", "-", "ab-") == (w == "a" * (len(w) // 2) + "b" * (len(w) // 2)) for w in words(AB, 10))
got["cse-2017-2-cs-40"] = "D"  # I is wrong (primes), III is `double`, IV is the counter

# ── Lesson 2 ────────────────────────────────────────────────────────────────
marked = lambda s: s.count("c") == 1 and s.split("c")[0] == s.split("c")[1]
beaten(marked, lambda p: "0" * p + "1" * p + "c" + "0" * p + "1" * p)
got["cse-1999-b-55"] = None

# ── Lesson 3: closure. A safe operation has a construction, an unsafe one a pair that fails ──
X, Y = {"X": "aXb|"}, {"Y": "bYc|"}
one, two = Cfg(X, "X").words(8), Cfg(Y, "Y").words(8)
context_free(one | two, {"S": "X|Y", **X, **Y}, 8)
context_free({x + y for x in one for y in two}, {"S": "XY", **X, **Y}, 8)
star = {""}
for _ in range(4):
    star |= {x + y for x in star for y in one if len(x + y) <= 8}
context_free(star, {"S": "XS|", **X}, 8)
# not a^n b^n c^n: out of order, or two neighbours differ. Its complement is a^n b^n c^n, so complement is not safe
rest = {w for w in words("abc", 7) if not abc_equal(w)}
context_free(rest, {
    "S": "TbTaT|TcTaT|TcTbT|DC|AE", "T": "aT|bT|cT|", "C": "cC|", "A": "aA|",
    "D": "aDb|F|G", "F": "aF|a", "G": "bG|b", "E": "bEc|G|H", "H": "cH|c",
}, 7)
SAFE = {"union": True, "concat": True, "star": True, "meet": False, "complement": False}

got["cse-1992-a-2-xix"] = picks({"A": SAFE["union"], "B": SAFE["complement"], "C": SAFE["meet"], "D": SAFE["star"]})
got["cse-1999-a-5"] = "".join(picks({
    "A": SAFE["union"] and SAFE["meet"], "B": SAFE["union"] and SAFE["star"],
    "C": SAFE["meet"] and SAFE["complement"], "D": SAFE["complement"] and SAFE["star"],
}))
# A of 2001: "not a copy" is context-free. If it were deterministic, so would be its complement, the copies
got["cse-2001-a-5"] = "".join(picks({"A": False, "B": SAFE["union"], "C": SAFE["meet"], "D": SAFE["complement"]}))

# With a regular language: the machine runs beside the stack, so L ∩ R and L − R are safe. R − L with R = everything
# is the complement of L.
MIX = {"L∩R": True, "L−R": True, "R−L": SAFE["complement"]}
claims = {"I": SAFE["union"], "II": SAFE["complement"], "III": MIX["L−R"], "IV": SAFE["meet"]}
got["cse-2017-2-cs-4"] = {("I", "II", "IV"): "A", ("I", "III"): "B", ("II", "IV"): "C", ("I",): "D"}[tuple(picks(claims))]
got["cse-2021-1-cs-1"] = "".join(k for k, v in {"A": MIX["L∩R"], "B": SAFE["concat"], "C": MIX["R−L"], "D": SAFE["union"]}.items() if not v)
got["cse-1996-a-33"] = "".join(k for k, v in {"A": SAFE["concat"], "B": SAFE["meet"], "C": MIX["L∩R"], "D": SAFE["union"]}.items() if not v)
got["cse-1999-a-29"] = [k for k, v in {"A": not MIX["L−R"], "B": MIX["L∩R"], "C": SAFE["complement"], "D": True}.items() if not v]

# not L or not M = not (L and M). With L = everything it is the complement of M:
#   M = everything gives the empty set (regular, so C is wrong); M = "not a^n b^n c^n" gives a language that is
#   neither regular nor context-free (A and B are wrong)
got["it-2005-cs-4"] = "D"

# L ∩ M with M = everything is L itself: it can be regular (L empty), not regular (a^n b^n) and not deterministic
got["it-2006-cs-32"] = "D"

# The set identities of 2021, on every pair of small sets: 1 is the regular one
U = range(3)
sets = [frozenset(x for x in U if m >> x & 1) for m in range(8)]
non = lambda s: frozenset(U) - s
for r in sets:
    for l in sets:
        assert non(non(r) | non(l)) == r & l  # B: regular with context-free
        assert r | (l | non(l)) == frozenset(U)  # C: everything
        assert (r & l) | (non(r) & l) == l  # D: the context-free language itself
got["cse-2021-2-cs-12"] = "; ".join(picks({"A": MIX["R−L"], "B": MIX["L∩R"], "C": True, "D": True}))

# ── Lesson 3: work out the set ──────────────────────────────────────────────
L1 = made(lambda n, m: "a" * n + "b" * n + "c" * m, 2, 10, pos)
L2 = made(lambda n, m: "a" * n + "b" * m + "c" * m, 2, 10, pos)
assert L1 & L2 == made(lambda n: "a" * n + "b" * n + "c" * n, 1, 10, lambda n: n)
beaten(blocks("abc", lambda i, j, k: i == j == k and i), lambda p: "a" * p + "b" * p + "c" * p)
got["cse-2005-cs-55"] = "A"

L1 = made(lambda m, n: "a" * m + "b" * m + "c" + "a" * n + "b" * n, 2, 11)
L2 = made(lambda i, j, k: "a" * i + "b" * j + "c" * k, 3, 11)
assert L1 & L2 == made(lambda m: "a" * m + "b" * m + "c", 1, 11)
context_free(L1 & L2, {"S": "Xc", "X": "aXb|"}, 11)
not_regular((L1 & L2 | made(lambda m: "a" * m + "b" * m + "c", 1, 40)).__contains__, lambda i: "a" * i, lambda i: "b" * i + "c")
got["cse-2009-cs-40"] = "C"

G1, G2 = {"S": "aSb|T", "T": "cT|"}, {"S": "bSa|T", "T": "cT|"}
assert Cfg(G1).words(12) & Cfg(G2).words(12) == {"c" * n for n in range(13)}
got["cse-2017-1-cs-37"] = "B"

context_free(left | right, {"S": "XC|AY", "X": "aXb|", "Y": "bYc|", "C": "cC|", "A": "aA|"}, 10)
got["cse-2017-1-cs-38"] = "A"  # the intersection is a^n b^n c^n, asserted at the top

# ── Lesson 3: prefixes ──────────────────────────────────────────────────────
equal = [w for w in words(B, 12) if w and w.count("0") == w.count("1")]
init = {w[:i] for w in equal for i in range(len(w) + 1)}
assert {w for w in init if len(w) <= 6} == set(words(B, 6))
got["cse-1996-a-34"] = "B"

rows = bank(got)
assert len(got) == 34, len(got)  # the 33 of the outline and one from Compiler Design
for i, key in got.items():
    if key is None:
        assert rows[i]["type"] == "DESC" and "0^p1^pc0^p1^p" in rows[i]["answer"], i
    else:
        assert rows[i]["answer"] == key, (i, key, rows[i]["answer"])
print(f"{len(got)} keys agree with the bank")
