"""Chapter 1: every practice answer worked out from the words of the question."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from itertools import combinations, product

from _lib01 import all_strings, concat, order, plus, prefixes, star, subsequences, substrings, suffixes
from toclib import practice

P = {k[-6:]: v for k, v in practice("01-foundations").items()}
got = {}
N = 8
zeros = lambda ns: {"0" * n for n in ns}
only = lambda true: [l for l, v in true.items() if v]

got["01-q01"] = sum(len(s) >= 3 for s in substrings("abcdefgh"))
got["01-q02"] = len(prefixes("abcdefghij") | suffixes("abcdefghij"))
got["01-q03"] = len(substrings("aaabb"))

A, B, C = set(), {""}, {"a"}
value = concat(C, star(A, N)) | concat(B, A)
got["01-q04"] = next(l for l, v in zip("ABCD", (set(), {""}, {"a"}, {"", "a"})) if v == value)

some = [set(), {""}, {"a"}, {"a", "b"}, {"", "ab"}, {"aa", "b"}]
got["01-q05"] = only({
    "A": all(concat(L, set()) == set() for L in some),
    "B": all(concat(L, {""}) == L for L in some),
    "C": all(L | set() == set() for L in some),
    "D": all(star(L | {""}, N) == star(L, N) for L in some),
})
got["01-q06"] = len(concat({"a", "ab"}, {"", "b", "bb"}))

value = concat({"a" * n + "b" * n for n in range(N)}, {"b" * n + "a" * n for n in range(N)}, N)
blocks = [(i, j, k) for i in range(N + 1) for j in range(N + 1) for k in range(N + 1) if i + j + k <= N]
make = lambda keep: {"a" * i + "b" * j + "a" * k for i, j, k in blocks if keep(i, j, k)}
rules = {"A": lambda i, j, k: i == k and j == 2 * i, "B": lambda i, j, k: j == i + k, "C": lambda i, j, k: i == k, "D": lambda i, j, k: True}
got["01-q07"] = next(l for l, r in rules.items() if make(r) == value)

L = star({"a", "ab", "ba"}, 6)
got["01-q08"] = only({l: w in L for l, w in zip("ABCD", ("aabba", "bab", "baabab", "abbba"))})
got["01-q09"] = sum(len(w) == 6 for w in star({"aa", "b"}, 6))
got["02-q01"] = order(zeros([0, *(n for n in range(61) if n % 5 in (1, 2))]), 60)
got["02-q02"] = only({l: plus(L, N) == star(L, N) for l, L in zip("ABCD", ({"", "a"}, {"a", "b"}, set(), {"a" * n for n in range(N + 1)}))})
none = [l for l, L in zip("ABCD", ({""}, set(), {"", "0"}, zeros(range(41)))) if order(L, 40, limit=30) is None]
got["02-q03"] = none[0]
assert len(none) == 1

# ── The second lesson: laws and counting ────────────────────────────────────
rev = lambda A: {w[::-1] for w in A}
short = ["", "a", "b", "aa", "ab", "ba"]
sets = [set(c) for k in range(3) for c in combinations(short, k)]
law = lambda f, g: all(f(A, B) == g(A, B) for A in sets for B in sets)
S = lambda A: star(A, 6)
J = lambda A, B: concat(A, B, 6)
upto = lambda f: lambda A, B: {w for w in f(A, B) if len(w) <= 6}

backwards = upto(lambda A, B: rev(J(A, S(B))))
got["02-q04"] = "".join(only({
    "A": law(backwards, upto(lambda A, B: J(rev(A), S(rev(B))))),
    "B": law(backwards, upto(lambda A, B: J(S(rev(B)), rev(A)))),
    "C": law(backwards, upto(lambda A, B: S(J(rev(B), rev(A))))),
    "D": law(backwards, upto(lambda A, B: J(S(B), A))),
}))
got["02-q05"] = sum(len(w) == 7 and w == w[::-1] for w in all_strings("ab", 7))
both = lambda A, B: S(A | B)
got["02-q06"] = only({
    "A": law(lambda A, B: S(J(S(A), S(B))), both),
    "B": law(lambda A, B: S(J(S(A), B)), both),
    "C": law(lambda A, B: J(S(J(A, B)), A), lambda A, B: J(A, S(J(B, A)))),
    "D": law(lambda A, B: S(J(A, B)), lambda A, B: J(S(A), S(B))),
})
got["02-q07"] = only({
    "A": all(J(S(A), S(A)) == S(A) for A in sets),
    "B": all(S(S(A)) == S(A) for A in sets),
    "C": all(J(plus(A, 6), plus(A, 6)) == plus(A, 6) for A in sets),
    "D": all(J(plus(A, 6), S(A)) == plus(A, 6) for A in sets),
})
got["02-q08"] = len(subsequences("abac"))
got["02-q09"] = 2 ** len(all_strings("ab", 2))
bits = ["".join(t) for t in product("01", repeat=6)]
got["02-q10"] = sum("111" not in w for w in bits)
got["02-q11"] = sum("00" in w for w in bits)
x = [sum("aa" not in w for w in all_strings("abc", 7) if len(w) == n) for n in range(8)]
got["02-q12"] = "".join(only({l: all(x[n] == f(n) for n in range(2, 8)) for l, f in {
    "A": lambda n: 2 * x[n - 1] + x[n - 2],
    "B": lambda n: 2 * x[n - 1] + 2 * x[n - 2],
    "C": lambda n: 3 * x[n - 1] - x[n - 2],
    "D": lambda n: x[n - 1] + x[n - 2],
}.items()}))
assert (x[2], 3 * x[1] - x[0], 3 * x[2] - x[1], x[3]) == (8, 8, 21, 22)
got["02-q13"] = sum(w.count("1") == 3 and "11" not in w for w in map("".join, product("01", repeat=9)))

assert set(got) == set(P), set(got) ^ set(P)
for k, v in got.items():
    assert P[k]["answer"] == v, (k, v, P[k]["answer"])
    for w in P[k]["common_wrong"]:
        assert w["answer"] != v, (k, "a common wrong answer is the right one")
print(f"{len(got)} practice answers agree")
