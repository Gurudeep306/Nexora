"""Chapter 1: the rules, worked examples and figures' numbers of the lesson."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib01 import all_strings, concat, order, plus, power, prefixes, star, substrings, suffixes, tilings

N = 8
some = [set(), {""}, {"a"}, {"a", "b"}, {"", "ab"}, {"aa", "b"}, {"ab", "ba", "a"}]

# ── The words of the subject ────────────────────────────────────────────────
for k in range(6):
    for sigma in ("a", "ab", "abc"):
        assert len([w for w in all_strings(sigma, k) if len(w) == k]) == len(sigma) ** k
for a in some:
    for b in some:
        assert len(concat(a, b)) <= len(a) * len(b)
    assert power(a, 0) == {""}
    assert star(a, N) == set().union(*(power(a, k, N) for k in range(N + 1)))
    assert concat(a, set()) == concat(set(), a) == set() and concat(a, {""}) == concat({""}, a) == a
    assert ("" in plus(a, N)) == ("" in a)
    if "" in a:
        assert all(power(a, k, N) <= power(a, k + 1, N) for k in range(5))
assert power({"a", "b"}, 2) == {"aa", "ab", "ba", "bb"}
assert star(set(), N) == {""} and plus(set(), N) == set()

# ── Substrings ──────────────────────────────────────────────────────────────
for n in range(1, 11):
    w = "abcdefghij"[:n]
    assert len(substrings(w)) == n * (n + 1) // 2 + 1
    assert len(prefixes(w)) == len(suffixes(w)) == n + 1
assert len(substrings("aaaaa")) - 1 == 5 and 5 * 6 // 2 == 15

# ── Worked examples ─────────────────────────────────────────────────────────
assert concat(concat({""} | set(), {"a", "b"}), star(set(), N)) == {"a", "b"}
value = concat({"a" * n + "b" * n for n in range(N)}, {"b" * n for n in range(N + 1)}, N)
assert value == {"a" * i + "b" * k for i in range(N + 1) for k in range(i, N + 1) if i + k <= N}
assert "abb" in value and "aab" not in value
L = ["aa", "ba", "abb"]
assert not any(x != y and y.startswith(x) for x in L for y in L)
assert "aabaabbaabb" == "aa" + "ba" + "abb" + "aa" + "bb" and not any("bb".startswith(x) for x in L)
assert tilings("aabaabbaabb", L) == []
gap = {"0" * n for n in range(41) if n != 1}
assert order(gap, 40) == 1 and power(gap, 5, 40) == gap

# When no piece begins another, a string has at most one cut.
for w in all_strings("ab", 9):
    assert len(tilings(w, L)) <= 1

# ── Make it yourself: {a, ab}* is "each b straight after an a" ──────────────
assert star({"a", "ab"}, 10) == {w for w in all_strings("ab", 10) if all(i > 0 and w[i - 1] == "a" for i, c in enumerate(w) if c == "b")}
print("rules, examples and figures agree")
