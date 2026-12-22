"""Chapter 5: the rules, tables, worked examples and written-out figures of the four lessons."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib05 import (blocks, count_of, cuts, is_prime, is_square, not_regular, on_blocks, pumpable,
                    regular, rev, smallest_length, survives, works_as_length)
from toclib import ROOT, agree, figure, product_of, smallest, words

B, AB = "01", "ab"
size = lambda alphabet, rule, **k: len(smallest(alphabet, rule, **k).delta)
val = lambda w: int(w or "0", 2)
anbn = on_blocks(AB, lambda n, m: n == m)
apart = lambda w: w.count("0") - w.count("1")
heads = lambda w: (w[:i] for i in range(len(w) + 1))
splits = lambda w: ((w[:i], w[i:j], w[j:]) for i in range(len(w) + 1) for j in range(i, len(w) + 1))
LS = [smallest(AB, r) for r in (
    lambda w: w.endswith("b") and w.count("b") == 1, lambda w: w.count("a") % 3 == 1,
    lambda w: "aba" in w, lambda w: w[:1] == "a" and w[-1:] == "b", lambda w: w in ("ab", "bba"))]

# ── Figures written out by hand ─────────────────────────────────────────────
agree(figure("toc-05-loop"), lambda w: w.endswith("ab"))
agree(figure("toc-05-try-prefix"), lambda w: any(w + z == "ab" * k for z in ("", "b") for k in range(9)), 11)
assert figure("toc-05-try-prefix").size() == 3
for w in words(AB, 8, 3):  # three states: any three symbols visit one of them twice
    seen = [next(iter(figure("toc-05-loop").run(h))) for h in heads(w[:3])]
    assert len(set(seen)) < 4

# ── Lesson 1 ────────────────────────────────────────────────────────────────
# the closure table: each operation on machines agrees with its words, and stays finite
for L in LS:
    agree(L.complement(), lambda w: not L.accepts(w), 8)
    size(AB, lambda w: L.accepts(rev(w)), look=6, verify=8)
    size(AB, lambda w: any(L.accepts(w + z) for z in words(AB, 5)), look=5, verify=7)
    size(AB, lambda w: any(L.accepts(z + w) for z in words(AB, 5)), look=5, verify=7)
    for M in LS:
        for keep in (lambda x, y: x or y, lambda x, y: x and y, lambda x, y: x and not y):
            agree(product_of(L, M, keep), lambda w: keep(L.accepts(w), M.accepts(w)), 7)
        size(AB, lambda w: any(L.accepts(w[:i]) and M.accepts(w[i:]) for i in range(len(w) + 1)), look=6, verify=8)

regular(lambda w: (blocks(w, AB) or (0,))[0] == 2 and blocks(w, AB)[1] >= 2, "aabbb*", AB, 9)
not_regular(on_blocks(AB, lambda n, m: m >= n >= 1), lambda i: "a" * (i + 1), lambda i, j: "b" * (i + 1))
# ex-backwards: L = (L ∪ R) − R when they do not meet; and without that, L can be aⁿbⁿ
for l in range(32):
    for r in range(32):
        assert l & r or ((l | r) & ~r) == l
# ex-repeat: {ww : w in a*b}
double = lambda w: len(w) % 2 == 0 and w[:len(w) // 2] == w[len(w) // 2:]
not_regular(lambda w: double(w) and LS[0].accepts(w[:len(w) // 2]), lambda i: "a" * i + "b", lambda i, j: "a" * i + "b")
for L in LS:
    size(AB, lambda w: L.accepts(w + w), look=5, verify=7)
# why-half: the pair (state, set of states that finish in |u| steps) decides half(L)
for L in LS:
    n = len(L.delta)
    back = lambda S: frozenset(q for q in L.delta if any(next(iter(L.delta[q][c])) in S for c in AB))
    pairs = set()
    for u in words(AB, 6):
        q, S = next(iter(L.run(u))), frozenset(L.accept)
        for _ in u:
            S = back(S)
        pairs.add((q, S))
        assert (q in S) == any(L.accepts(u + v) for v in words(AB, len(u), len(u)))
    assert len(pairs) <= n * 2 ** n
# fig-regions: P = a*b*, Q = aⁿbⁿ
P = lambda w: blocks(w, AB) is not None
for hard in (lambda w: P(w) and anbn(w), lambda w: P(w) and not anbn(w), lambda w: not anbn(w)):
    not_regular(hard, lambda i: "a" * i, lambda i, j: "b" * i)
regular(lambda w: P(w) or anbn(w), "a*b*", AB, 9)

# ── Lesson 2 ────────────────────────────────────────────────────────────────
for N in range(1, 6):
    assert size(AB, lambda w: anbn(w) and 1 <= len(w) <= 2 * N, look=2 * N, verify=2 * N + 2) == 2 * N + 2
assert max(len(w) for w in words(AB, 9) if w.count("a") == w.count("b") <= 3) == 6
assert size(AB, lambda w: w.count("a") <= 3) == 5
# ex-counts
regular(on_blocks(AB, lambda n, m: m % 3 == 0), "a*(bbb)*", AB, 11)
not_regular(on_blocks(AB, lambda n, m: m == 3 * n), lambda i: "a" * i, lambda i, j: "bbb" * i)
size(AB, on_blocks(AB, lambda n, m: (n + m) % 2 == 1))
not_regular(on_blocks(AB, lambda n, m: n <= 2 * m), lambda i: "aa" * i, lambda i, j: "b" * i)
# trap-intersection: {a,b}* ∩ {aⁿbⁿcᵐ} = aⁿbⁿ
for w in words("abc", 7):
    assert ("c" not in w and on_blocks("abc", lambda n, m, k: n == m)(w)) == ("c" not in w and anbn(w))
for k in range(1, 5):
    assert size(B, lambda w: all(abs(apart(h)) <= k for h in heads(w)), look=2 * k + 1, verify=10) == 2 * k + 2
    not_regular(lambda w: abs(apart(w)) <= k, lambda i: "0" * (i * (2 * k + 1)), lambda i, j: "1" * (i * (2 * k + 1)))
assert size(B, lambda w: all(0 <= apart(h) <= 3 for h in heads(w)), look=6) == 5
not_regular(lambda w: all(apart(h) >= 0 for h in heads(w)), lambda i: "0" * i, lambda i, j: "1" * j)
not_regular(lambda w: apart(w) == 0 and all(apart(h) >= 0 for h in heads(w)), lambda i: "0" * i, lambda i, j: "1" * i)
# ex-swallow, all parts non-empty
wxr = lambda w: any(x and y and z == rev(x) for x, y, z in splits(w))
wxw = lambda w: any(x and y and z == x for x, y, z in splits(w))
regular(wxr, "a[ab]+a|b[ab]+b", AB, 11)
regular(lambda w: any(len(w) > 2 * n and w[:n] == "a" * n == w[-n:] for n in range(1, len(w) + 1)), "a[ab]+a", AB, 11)
not_regular(wxw, lambda i: "a" + "b" * (i + 1) + "b", lambda i, j: "a" + "b" * (j + 1))
regular(lambda w: any(z == x for x, _, z in splits(w)), "[ab]*", AB, 8)
# ex-alternate
regular(lambda w: count_of(w, "01") == count_of(w, "10") + 1, "0[01]*1", B, 12)
for f, g in (("01", "10"), ("110", "011")):
    assert {count_of(w, f) - count_of(w, g) for w in words(B, 12)} == {-1, 0, 1}
# ex-numbers
regular(lambda w: w[:1] == "1" and any(val(w) == 4 ** n for n in range(8)), "1(00)*", B, 13)
regular(lambda w: w[:1] == "1" and any(val(w) == 2 ** n for n in range(14)), "10*", B, 13)

# toc-05-sort: every verdict, worked out item by item
with open(os.path.join(ROOT, "content/gate-notes/toc/patterns/toc-05-sort.json"), encoding="utf-8") as f:
    items = json.load(f)["items"]
bounded = lambda *a, **k: size(*a, **k) > 0
cube = lambda n: round(n ** (1 / 3)) ** 3 == n
sort = [
    bounded(AB, on_blocks(AB, lambda n, m: (n + m) % 2 == 0)),
    not not_regular(on_blocks(AB, lambda n, m: n > m), lambda i: "a" * (i + 1), lambda i, j: "b" * (i + 1)),
    not not_regular(on_blocks(AB, lambda n, m: n == m != 5), lambda i: "a" * (i + 6), lambda i, j: "b" * (i + 6)),
    bounded(AB, lambda w: count_of(w, "ab") == count_of(w, "ba")),
    True,  # finite: no string is longer than 200
    not not_regular(lambda w: w.count("c") == 1 and w == rev(w), lambda i: "a" * i, lambda i, j: "c" + "a" * i),
    regular(lambda w: any(m and m == rev(m) and len(m) % 2 == 0 for _, m, _ in splits(w)), "[ab]*(aa|bb)[ab]*", AB, 10),
    bounded("0", lambda w: len(w) % 6 == 0 or len(w) % 10 == 0, look=30, verify=70),
    not all(cube((k + 1) ** 3) and (k + 1) ** 3 - k ** 3 > 3 * k for k in range(1, 40)),
    bounded(B, lambda w: val(w) % 7 == 3),
]
assert [i["regular"] for i in items] == sort, list(zip([i["text"] for i in items], sort))

# ── Lesson 3 ────────────────────────────────────────────────────────────────
more = on_blocks(AB, lambda n, m: n > m)
for p in range(1, 12):
    s = "a" * (p + 1) + "b" * p
    assert more(s) and all(not more(x + z) for x, y, z in cuts(s, p))
    assert all(more(x + y * i + z) for x, y, z in cuts(s, p) for i in range(1, 6))  # repeating proves nothing
    assert len(list(cuts("a" * p + "b" * p, p))) == p * (p + 1) // 2
    assert pumpable(anbn, "a" * p + "b" * p, p) is None


def loops(parts, longest):
    strings = [c * n for c, f, s in parts for n in range(f, longest + 1, s)]
    start = {c: (f, s) for c, f, s in parts}
    member = lambda w: len(set(w)) == 1 and w[0] in start and len(w) >= start[w[0]][0] and (len(w) - start[w[0]][0]) % start[w[0]][1] == 0
    return strings, member


rule = lambda f, s: max(f + 1, s)
for f in range(1, 8):
    for s in range(1, 9):
        strings, member = loops([("a", f, s)], f + 4 * s + 9)
        p = smallest_length(strings, member, 20)
        assert p == rule(f, s), (f, s, p)
        assert all(works_as_length(strings, member, q)[0] for q in range(p, p + 5))
for a, b, says in (((4, 2), (3, 7), 7), ((1, 2), (5, 4), 6)):  # ex-length, and the figure
    strings, member = loops([("a", *a), ("b", *b)], 40)
    assert smallest_length(strings, member, 20) == says == max(rule(*a), rule(*b))
assert works_as_length(*loops([("a", 4, 2), ("b", 3, 7)], 40), 6) == (False, "b" * 10)
for longest in range(1, 7):
    fin = ("ab" * 9)[:longest]
    assert smallest_length([fin], lambda w: w == fin, 12) == longest + 1
# trap-states: p = number of states always works
for L in LS:
    members = [w for w in words(AB, 9) if L.accepts(w)]
    assert works_as_length(members, L.accepts, len(L.delta))[0]
# fig-survive: aⁱbʲcᵏ, one a forces j = k. Every string can be pumped, and it is not regular
tricky = lambda w: (b := blocks(w, "abc")) is not None and (b[0] != 1 or b[1] == b[2])
members = [w for w in words("abc", 8) if tricky(w)]
assert works_as_length(members, tricky, 2)[0]
not_regular(tricky, lambda i: "a" + "b" * i, lambda i, j: "c" * i)

# ── Lesson 4 ────────────────────────────────────────────────────────────────
assert size(AB, lambda w: w in ("ab", "ba")) == 5
pal = lambda w: w == rev(w)
not_regular(pal, lambda i: "a" * i + "b", lambda i, j: "a" * i)
not_regular(anbn, lambda i: "a" * i, lambda i, j: "b" * i)
assert size(AB, on_blocks(AB, lambda n, m: (n - m) % 3 == 0), look=5) == 7
print("chapter 5 lessons agree")
