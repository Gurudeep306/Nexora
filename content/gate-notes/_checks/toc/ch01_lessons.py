"""Chapter 1: the rules, worked examples and figures' numbers of the lesson."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib01 import all_strings, concat, order, plus, power, prefixes, star, subsequences, substrings, suffixes, tilings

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
# ── The second lesson ───────────────────────────────────────────────────────
rev = lambda A: {w[::-1] for w in A}
for a in some:
    assert rev(star(a, 6)) == star(rev(a), 6)
    for b in some:
        assert rev(concat(a, b)) == concat(rev(b), rev(a)) and rev(a | b) == rev(a) | rev(b)
        assert star(a | b, 6) == star(concat(star(a, 6), star(b, 6), 6), 6)
        for c in some:
            assert concat(a, b | c) == concat(a, b) | concat(a, c)
assert rev(concat(star({"ab"}, 9), {"c"}, 9)) == concat({"c"}, star({"ba"}, 9), 9) and "ababc"[::-1] == "cbaba"
assert star({"a"} & {"aa"}, 6) == {""} and "aa" in star({"a"}, 6) & star({"aa"}, 6)
assert star({"a"} & {"b"}, 6) == star({"a"}, 6) & star({"b"}, 6) == {""}
for n in range(1, 8):
    assert len(subsequences("abcdefg"[:n])) == 2 ** n
assert 2 ** sum(len(w) == 3 for w in all_strings("01", 3)) == 256
count = lambda sigma, n, bad: sum(len(w) == n and not any(b in w for b in bad) for w in all_strings(sigma, n))
no11 = [count("01", n, ["11"]) for n in range(9)]
no000 = [count("01", n, ["000"]) for n in range(9)]
assert no11[1:3] == [2, 3] and all(no11[n] == no11[n - 1] + no11[n - 2] for n in range(2, 9))
assert no000[:6] == [1, 2, 4, 7, 13, 24] and all(no000[n] == sum(no000[n - 3:n]) for n in range(3, 9))
assert sum(w.count("1") == 2 and len(w) == 6 and "11" not in w for w in all_strings("01", 6)) == 10
print("rules, examples and figures agree")
