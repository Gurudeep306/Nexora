"""Chapter 2: the rules, worked examples and written-out figures of both lessons."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from toclib import agree, figure, product_of, smallest, witness, words

B, AB = "01", "ab"
size = lambda alphabet, rule, **k: len(smallest(alphabet, rule, **k).delta)
val = lambda w: int(w or "0", 2)

# ── Figures written out by hand (families are tested in tests/automata.test.js) ──
agree(figure("toc-02-first-dfa"), lambda w: w.count("1") % 2 == 0)
agree(figure("toc-02-read-a-machine"), lambda w: w.endswith("00"))
agree(figure("toc-02-try-a-to-b"), lambda w: w.startswith("a") and w.endswith("b"))
agree(figure("toc-02-limits"), lambda w: w.count("a") == 1 and w.count("b") >= 2)
assert figure("toc-02-limits").size() == 7 == len(figure("toc-02-limits").delta)
agree(figure("toc-02-how-many"), lambda w: w.endswith("0"))
run = figure("toc-02-first-dfa")
assert [next(iter(run.run("11010"[:i]))) for i in range(6)] == ["E", "O", "E", "E", "O", "O"]
assert [next(iter(figure("toc-02-read-a-machine").run("1001"[:i]))) for i in range(5)] == ["q0", "q0", "q1", "q2", "q0"]

# ── Lesson 1 ────────────────────────────────────────────────────────────────
no11 = smallest(B, lambda w: "11" not in w)
pairs = [(sum(no11.accepts(w) and not w.endswith("1") for w in words(B, n, n)), sum(no11.accepts(w) and w.endswith("1") for w in words(B, n, n))) for n in range(5)]
assert pairs == [(1, 0), (1, 1), (2, 1), (3, 2), (5, 3)]
ends, has = smallest(B, lambda w: w.endswith("01")), smallest(B, lambda w: "01" in w)
assert witness(ends, has, lambda x, y: x and not y) is None and witness(ends, has) == "010"

# ── Lesson 2: the rules, for every pattern up to length 4 and many numbers ───
for w in words(B, 4, 1):
    n = len(w)
    assert size(B, lambda s: s.startswith(w)) == n + 2
    assert size(B, lambda s: s.endswith(w)) == n + 1
    assert size(B, lambda s: w in s) == n + 1
    assert size(B, lambda s: w not in s) == n + 1
for alphabet in ("ab", "abc"):
    assert size(alphabet, lambda s: s != "" and s[0] == s[-1], look=3, verify=6) == 1 + 2 * len(alphabet)
for k in range(1, 4):
    for r in range(0, 4):
        assert size(AB, lambda s: len(s) >= k + r and s[k - 1] == "a", look=k + r) == k + r + 2
for n in range(1, 6):
    assert size(AB, lambda s: len(s) == n, look=6) == n + 2
    assert size(AB, lambda s: len(s) <= n, look=6) == n + 2
    assert size(AB, lambda s: len(s) >= n, look=6) == n + 1
    assert size(AB, lambda s: len(s) % n == 0, look=6) == n
    assert size(AB, lambda s: len(s) > 0 and len(s) % n == 0, look=6) == n + 1
ring = lambda n: smallest("a", lambda s: len(s) % n == 0, look=n)
for m in range(2, 7):
    for n in range(2, 7):
        a = smallest(AB, lambda s: s.count("a") % m == 0, look=m)
        b = smallest(AB, lambda s: s.count("b") % n == 0, look=n)
        for keep in (lambda x, y: x and y, lambda x, y: x or y, lambda x, y: x and not y):
            assert product_of(a, b, keep).size() == m * n
        lcm = next(x for x in range(1, m * n + 1) if x % m == 0 and x % n == 0)
        assert product_of(ring(m), ring(n), lambda x, y: x and y).size() == lcm
        assert product_of(ring(m), ring(n), lambda x, y: x or y).size() <= lcm
        assert product_of(ring(m), ring(n), lambda x, y: x and not y).size() <= lcm
for n in range(2, 17):
    odd, twos = n, 0
    while odd % 2 == 0:
        odd, twos = odd // 2, twos + 1
    assert size(B, lambda s: val(s) % n == 0, look=6) == odd + twos, n
for p in range(2, 8):
    for q in range(p + 1, 9):
        if all(p % d or q % d for d in range(2, q)):
            made = [any((x - p * i) % q == 0 for i in range(x // p + 1)) for x in range(p * q + 1)]
            assert max(x for x, ok in enumerate(made) if not ok) == p * q - p - q
            assert size("a", lambda s: any((len(s) - p * i) % q == 0 for i in range(len(s) // p + 1)), look=p * q, verify=2 * p * q) == p * q - p - q + 2

# ── Lesson 2: worked examples ───────────────────────────────────────────────
assert size(AB, lambda s: not s.startswith("ab")) == 4
m = smallest(B, lambda s: s.endswith("0101"))
assert len(m.delta) == 5 and m.run("01010") == m.run("010") and m.run("01011") == m.run("")
assert size(AB, lambda s: s != "" and s[0] == s[-1] == "a") == 4
assert size(B, lambda s: s.count("01") >= 2) == 5
m = smallest(AB, lambda s: all(s[i + 1:i + 2] == "b" for i, c in enumerate(s) if c == "a"))
assert len(m.delta) == 3 and len(m.accept) == 1
m = smallest(AB, lambda s: "aa" not in s)
assert len(m.delta) == 3 and len(m.accept) == 2
assert size(AB, lambda s: s[1:2] == "a" and s[-1] == "b") == 5
assert size(AB, lambda s: len(s) >= 2 and len(s) % 2 == 0) == 3
assert size(AB, lambda s: s.count("a") % 2 == s.count("b") % 2) == 2
assert size(B, lambda s: val(s) % 4 == 0) == 3
assert size("a", lambda s: len(s) != 1) == 3
assert size(B, lambda s: (s.count("0") - s.count("1")) % 3 == 0) == 3
assert size(AB, lambda s: s.count("a") == 2 and s.count("b") % 3 == 0) == 10
for n in range(1, 5):
    assert size(AB, lambda s: s.count("a") >= n) == n + 1
    assert size(AB, lambda s: s.count("a") == n) == size(AB, lambda s: s.count("a") <= n) == n + 2
print("rules, examples and figures agree")
