"""Chapter 5: the rules, tables, worked examples and written-out figures of the five lessons."""
import functools
import itertools
import json
import math
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib05 import (blocks, count_of, cuts, is_prime, is_square, not_regular, on_blocks, pumpable,
                    regular, rev, smallest_length, survives, works_as_length)
from toclib import ROOT, Fsm, agree, dfa, figure, product_of, smallest, words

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


def walk(m, q, w):
    """The states of m after reading w from q."""
    at = {q}
    for c in w:
        at = {t for p in at for t in m.delta[p].get(c, ())}
    return at


def image_has(m, h, w):
    """Is w in h(L(m))? Search over (state, symbols of w already written)."""
    seen, todo = {(m.start, 0)}, [(m.start, 0)]
    while todo:
        q, i = todo.pop()
        if i == len(w) and q in m.accept:
            return True
        for c in AB:
            if w.startswith(h[c], i):
                for t in m.delta[q][c]:
                    n = (t, i + len(h[c]))
                    if n not in seen:
                        seen.add(n)
                        todo.append(n)
    return False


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

# ── Lesson 3: the length tests ──────────────────────────────────────────────
def useful_loop(m):
    """Straight from the picture: a loop on a state that is reached and can still finish."""
    step = lambda q: {next(iter(t)) for t in m.delta[q].values()}
    def far(qs):
        seen, todo = set(), list(qs)
        while todo:
            for t in step(todo.pop()):
                if t not in seen:
                    seen.add(t)
                    todo.append(t)
        return seen
    reached = far([m.start]) | {m.start}
    return any(q in far([q]) and (far([q]) & set(m.accept)) for q in reached)


def all_dfas(n):
    """Every DFA over {a, b} with states 0..n-1 and start 0."""
    for t in itertools.product(range(n), repeat=2 * n):
        for bits in range(2 ** n):
            yield dfa(AB, "0", {str(q) for q in range(n) if bits >> q & 1}, {str(q): f"{t[2 * q]} {t[2 * q + 1]}" for q in range(n)})


for n in (1, 2, 3):
    for m in all_dfas(n):
        lens = {len(w) for w in words(AB, 2 * n - 1) if m.accepts(w)}
        endless = useful_loop(m)
        assert endless == any(n <= k for k in lens)
        assert not endless or any(k < n for k in lens)
        # not empty exactly when something shorter than n is accepted: every accepting state reached says so
        reached, todo = {"0"}, ["0"]
        while todo:
            for t in m.delta[todo.pop()].values():
                for q in set(t) - reached:
                    reached.add(q)
                    todo.append(q)
        assert bool(reached & set(m.accept)) == any(k < n for k in lens)

# ── Lesson 5 ────────────────────────────────────────────────────────────────
number = lambda c: (lambda w: w.count(c))
na, nb = number("a"), number("b")
ordered = lambda w: blocks(w, AB) is not None
# fig-sieve and ex-sieve: what falls through is what the page says, and it is not regular
sieves = [(lambda w: na(w) == nb(w), ordered, lambda n: "a" * n + "b" * n),
          (lambda w: not (ordered(w) and na(w) != nb(w)), ordered, lambda n: "a" * n + "b" * n),
          (lambda w: double(w), lambda w: nb(w) == 2 and w.endswith("b"), lambda n: "a" * n + "b" + "a" * n + "b"),
          (lambda w: na(w) == 3 * nb(w), ordered, lambda n: "a" * 3 * n + "b" * n)]
for hard, sieve, form in sieves:
    size(AB, sieve)
    both = lambda w: hard(w) and sieve(w)
    assert {w for w in words(AB, 10) if both(w)} == {form(n) for n in range(11) if len(form(n)) <= 10}
not_regular(anbn, lambda i: "a" * i, lambda i, j: "b" * i)
not_regular(lambda w: double(w) and nb(w) == 2 and w.endswith("b"), lambda i: "a" * i + "b", lambda i, j: "a" * i + "b")
not_regular(on_blocks(AB, lambda n, m: n == 3 * m), lambda i: "a" * 3 * i, lambda i, j: "b" * i)

# fig-mix and ex-mix
assert [w for w in words(AB, 10) if anbn(w) and anbn(rev(w))] == [""]
hard = [n for n in range(400) if not is_square(n)]
assert {x + y for x in hard for y in hard if x + y < 400} == set(range(4, 400))
assert all(not is_square(n - 2) or not is_square(n - 3) for n in range(4, 5000))
sums = lambda parts, top: {n for n, on in enumerate(functools.reduce(
    lambda on, n: on + [any(k <= n and on[n - k] for k in parts)], range(1, top + 1), [True])) if on}
assert sums([n for n in range(2, 60) if is_prime(n)], 59) == {0, *range(2, 60)}
assert all(any(anbn(w[:i]) for i in range(len(w) + 1)) for w in words(AB, 8))


def star_states(parts):
    """Smallest DFA of (a^x + a^y + …)* from the definition: distinct futures, looked at far enough."""
    top = 2 * max(parts) ** 2
    on = sums(parts, 2 * top)
    return len({tuple(n + k in on for k in range(top)) for n in range(top)})


# the rule, its gap and the numbers of the figure and of ex-tiles
for x in range(2, 13):
    for y in range(x + 1, 13):
        g = math.gcd(x, y)
        if y % x:
            assert star_states([x, y]) == (x - g) * (y - g) // g + 1, (x, y)
            assert max(set(range(0, 2 * x * y, g)) - sums([x, y], 2 * x * y)) == x * y // g - x - y
        else:
            assert star_states([x, y]) == x
assert [star_states(p) for p in ([3, 5], [4, 7], [4, 6], [6, 9], [6, 10, 15], [6, 8])] == [9, 19, 5, 7, 31, 13]
assert max(set(range(0, 200, 2)) - sums([6, 8], 200)) == 10

# replaced letters and quotients, on machines: the closure facts, then the figure
for L in LS:
    for h in ({"a": "ba", "b": "b"}, {"a": "", "b": "ab"}, {"a": "bb", "b": "a"}):
        put = lambda w: "".join(h[c] for c in w)
        moved = Fsm(AB, L.start, L.accept, {q: {c: walk(L, q, h[c]) for c in AB} for q in L.delta})
        agree(moved, lambda w: L.accepts(put(w)), 7)
        # a word of h(L) of length k has a source of length at most k(|Q| + 1) + |Q|: search by state instead
        size(AB, lambda w: image_has(L, h, w), look=5, verify=7)
    for R in LS:
        ends = {q for q in L.delta if any(R.accepts(z) and walk(L, q, z) & set(L.accept) for z in words(AB, 8))}
        cut = Fsm(AB, L.start, ends, L.delta)
        agree(cut, lambda w: any(R.accepts(z) and L.accepts(w + z) for z in words(AB, 8)), 4)
fig = {"a": "01", "b": "1"}
swap = lambda h, w: "".join(h[c] for c in w)
assert {swap(fig, "a" * n + "b") for n in range(5)} == {w for w in words(B, 9) if re.fullmatch("(01)*1", w)}
regular(lambda w: any(re.fullmatch("a*ba", w + "a" * k) for k in range(3)), "a*b|a*ba", AB, 9)
assert {swap({"a": "a", "b": ""}, "a" * n + "b" * n) for n in range(9)} == {"a" * n for n in range(9)}
agree(figure("toc-05-try-preimage"), lambda w: swap({"a": "11", "b": "1"}, w).count("1") % 3 == 0)
assert figure("toc-05-try-preimage").size() == 3
print("chapter 5 lessons agree")
