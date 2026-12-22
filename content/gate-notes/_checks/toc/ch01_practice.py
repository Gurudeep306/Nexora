"""Chapter 1: every practice answer worked out from the words of the question."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib01 import concat, order, plus, prefixes, star, substrings, suffixes
from toclib import practice

P = {k[-3:]: v for k, v in practice("01-foundations").items()}
got = {}
N = 8
zeros = lambda ns: {"0" * n for n in ns}
only = lambda true: [l for l, v in true.items() if v]

got["q01"] = sum(len(s) >= 3 for s in substrings("abcdefgh"))
got["q02"] = len(prefixes("abcdefghij") | suffixes("abcdefghij"))
got["q03"] = len(substrings("aaabb"))

A, B, C = set(), {""}, {"a"}
value = concat(C, star(A, N)) | concat(B, A)
got["q04"] = next(l for l, v in zip("ABCD", (set(), {""}, {"a"}, {"", "a"})) if v == value)

some = [set(), {""}, {"a"}, {"a", "b"}, {"", "ab"}, {"aa", "b"}]
got["q05"] = only({
    "A": all(concat(L, set()) == set() for L in some),
    "B": all(concat(L, {""}) == L for L in some),
    "C": all(L | set() == set() for L in some),
    "D": all(star(L | {""}, N) == star(L, N) for L in some),
})
got["q06"] = len(concat({"a", "ab"}, {"", "b", "bb"}))

value = concat({"a" * n + "b" * n for n in range(N)}, {"b" * n + "a" * n for n in range(N)}, N)
blocks = [(i, j, k) for i in range(N + 1) for j in range(N + 1) for k in range(N + 1) if i + j + k <= N]
make = lambda keep: {"a" * i + "b" * j + "a" * k for i, j, k in blocks if keep(i, j, k)}
rules = {"A": lambda i, j, k: i == k and j == 2 * i, "B": lambda i, j, k: j == i + k, "C": lambda i, j, k: i == k, "D": lambda i, j, k: True}
got["q07"] = next(l for l, r in rules.items() if make(r) == value)

L = star({"a", "ab", "ba"}, 6)
got["q08"] = only({l: w in L for l, w in zip("ABCD", ("aabba", "bab", "baabab", "abbba"))})
got["q09"] = sum(len(w) == 6 for w in star({"aa", "b"}, 6))
got["q10"] = order(zeros([0, *(n for n in range(61) if n % 5 in (1, 2))]), 60)
got["q11"] = only({l: plus(L, N) == star(L, N) for l, L in zip("ABCD", ({"", "a"}, {"a", "b"}, set(), {"a" * n for n in range(N + 1)}))})
none = [l for l, L in zip("ABCD", ({""}, set(), {"", "0"}, zeros(range(41)))) if order(L, 40, limit=30) is None]
got["q12"] = none[0]
assert len(none) == 1

assert set(got) == set(P), set(got) ^ set(P)
for k, v in got.items():
    assert P[k]["answer"] == v, (k, v, P[k]["answer"])
    for w in P[k]["common_wrong"]:
        assert w["answer"] != v, (k, "a common wrong answer is the right one")
print(f"{len(got)} practice answers agree")
