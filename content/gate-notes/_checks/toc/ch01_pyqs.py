"""Chapter 1: every past question's key worked out again, and compared with the bank."""
import os
import sys
from math import comb

sys.path.insert(0, os.path.dirname(__file__))
from _lib01 import concat, order, star, substrings, tilings
from toclib import bank, dfa, smallest, words

got = {}
letter = lambda options, v: next(l for l, x in options.items() if x == v)

# Substrings of n different symbols. The options leave ε out: with it no option fits.
fits = {"A": lambda n: n, "B": lambda n: n * n, "C": lambda n: n * (n - 1) // 2, "D": lambda n: n * (n + 1) // 2}
count = {n: len(substrings("abcdefghij"[:n])) for n in range(1, 11)}
got["cse-1994-a-15"] = "".join(l for l, f in fits.items() if all(count[n] - 1 == f(n) for n in count))
assert not any(all(count[n] == f(n) for n in count) for f in fits.values())

# ∅·a* ∪ ∅*
N = 9
value = concat(set(), star({"a"}, N), N) | star(set(), N)
got["cse-2013-cs-8"] = letter({"A": {""}, "B": set(), "C": star({"a"}, N), "D": {"", "a"}}, value)

# {aⁿ}{bⁿ}: equal to a*b*, which a DFA accepts, and not to {aⁿbⁿ}
product = concat({"a" * n for n in range(N + 1)}, {"b" * n for n in range(N + 1)}, N)
machine = smallest("ab", lambda w: "ba" not in w)
regular = product == {w for w in words("ab", N) if machine.accepts(w)}
matched = product == {"a" * n + "b" * n for n in range(N // 2 + 1)}
got["cse-2014-2-cs-15"] = {(True, False): "A", (False, True): "B", (True, True): "C", (False, False): "D"}[regular, matched]

strings = {1: "abaabaaabaa", 2: "aaaabaaaa", 3: "baaaaabaaaab", 4: "baaaaabaa"}
inside = {k for k, w in strings.items() if tilings(w, ["ab", "aa", "baa"])}
got["cse-2012-cs-25"] = letter({"A": {1, 2, 3}, "B": {2, 3, 4}, "C": {1, 2, 4}, "D": {1, 3, 4}}, inside)

# The machine in the figure: s (start, accepting) → m (accepting) ⇄ r
m = dfa("0", "s", {"s", "m"}, {"s": "m", "m": "r", "r": "m"})
language = {w for w in words("0", 40) if m.accepts(w)}
assert language == {""} | {"0" * n for n in range(1, 41, 2)}
got["cse-2018-cs-52"] = order(language, 40)

# Related questions the bank keeps under Discrete Maths.
fits = {"A": lambda n: n, "B": lambda n: n * n, "C": lambda n: 2 ** n, "D": lambda n: n * (n + 1) // 2}
got["cse-1998-a-23"] = "".join(l for l, f in fits.items() if all(count[n] - 1 == f(n) for n in count))

# Σ* with joining: ε is an identity on both sides, and no other string has an inverse.
sample = words("01", 4)
assert all(w + "" == "" + w == w for w in sample) and not any(u + v == "" for u in sample for v in sample if u)
got["cse-2003-cs-7"] = "A"

have = [sum("11" not in w for w in words("01", 9) if len(w) == n) for n in range(10)]
with11 = [2 ** n - c for n, c in enumerate(have)]
steps = {"A": (1, 2), "B": (1, 1), "C": (2, 1), "D": (2, 2)}
got["cse-2016-1-cs-2"] = "".join(l for l, (p, q) in steps.items() if all(have[n] == p * have[n - 1] + q * have[n - 2] for n in range(2, 10)))
steps = {"A": (1, 1), "B": (2, 1), "C": (1, 2), "D": (2, 2)}
got["cse-2015-1-cs-49"] = "".join(l for l, (p, q) in steps.items() if all(with11[n] == p * with11[n - 1] + q * with11[n - 2] + 2 ** (n - 2) for n in range(2, 10)))
got["cse-2025-1-cs-20"] = sum(any(x == y for x, y in zip(w, w[1:])) for w in words("abc", 5) if len(w) == 5)
apart = {(n, k): sum(w.count("1") == k and "11" not in w for w in words("01", 7) if len(w) == n + k) for n in range(1, 5) for k in range(1, 4)}
steps = {"A": lambda n, k: comb(n - 1, k), "B": lambda n, k: comb(n, k), "C": lambda n, k: comb(n, k + 1)}
got["cse-1999-a-3"] = "".join(l for l, f in steps.items() if all(f(*nk) == v for nk, v in apart.items())) or "D"
assert all(v == comb(n + 1, k) for (n, k), v in apart.items())

rows = bank(got)
for i, v in got.items():
    assert rows[i]["answer"] in (v, f"{v} to {v}"), (i, v, rows[i]["answer"])
print(f"{len(got)} past questions agree with the bank")
