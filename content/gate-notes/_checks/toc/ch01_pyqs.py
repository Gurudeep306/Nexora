"""Chapter 1: every past question's key worked out again, and compared with the bank."""
import os
import sys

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

rows = bank(got)
for i, v in got.items():
    assert rows[i]["answer"] == v, (i, v, rows[i]["answer"])
print(f"{len(got)} past questions agree with the bank")
