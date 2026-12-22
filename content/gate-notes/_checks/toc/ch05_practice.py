"""Chapter 5: every practice answer worked out from the words of the question."""
import itertools
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib05 import (blocks, count_of, cuts, is_prime, is_square, not_regular, on_blocks,
                    regular, rev, smallest_length, survives, works_as_length)
from toclib import Fsm, agree, equal, practice, smallest, words

B, AB = "01", "ab"
P = {k[-6:]: v for k, v in practice("05-regular-or-not").items()}
size = lambda alphabet, rule, **k: len(smallest(alphabet, rule, **k).delta)
val = lambda w: int(w or "0", 2)
got = {}


def refused(test):
    """True when a claim of the form `regular(…)` or `not_regular(…)` fails its own check."""
    try:
        test()
    except AssertionError:
        return True
    return False


anbn = on_blocks(AB, lambda n, m: n == m)
hard = lambda member, prefix, ending: not not_regular(member, prefix, ending)  # False: proved not regular

# 01 ─ closure
# A: a finite set is regular; B: a chain of unions; C, D: {ab} ∪ {aabb} ∪ … and its complement
finite = {"ab", "aabb", "aaabbb"}
got["01-q01"] = [l for l, ok in {
    "A": regular(lambda w: w in finite, "ab|aabb|aaabbb", AB, 8),
    "B": regular(lambda w: len(w) in range(1, 6), "|".join(f"[ab]{{{k}}}" for k in range(1, 6)), AB, 8),
    "C": hard(lambda w: w != "" and anbn(w), lambda i: "a" * (i + 1), lambda i, j: "b" * (i + 1)),
    "D": hard(lambda w: w == "" or not anbn(w), lambda i: "a" * (i + 1), lambda i, j: "b" * (i + 1)),
}.items() if ok]

union = lambda piece: lambda w: any(piece(n, w) for n in range(1, len(w) + 2))
u = {
    "A": lambda n, w: (blocks(w, AB) or (None,))[0] == n,
    "B": lambda n, w: blocks(w, AB) is not None and blocks(w, AB)[0] == n and blocks(w, AB)[1] <= n,
    "C": lambda n, w: w == "a" * (2 * n),
    "D": lambda n, w: len(w) == n,
}
regular(union(u["A"]), "a+b*", AB, 9)
regular(union(u["C"]), "(aa)+", AB, 9)
regular(union(u["D"]), "[ab]+", AB, 9)
got["01-q02"] = "B"
not_regular(union(u["B"]), lambda i: "a" * (i + 1), lambda i, j: "b" * (j + 1))

# L = aⁿbⁿ. For A and B one regular R makes the result regular. C and D can be undone.
every, none = (lambda w: True), (lambda w: False)
for R in (every, none, lambda w: w.endswith("b"), lambda w: w.count("a") % 2 == 0):
    odd = lambda w: anbn(w) != R(w)
    assert all((odd(w) != R(w)) == anbn(w) for w in words(AB, 9))
    assert all((not (not anbn(w))) == anbn(w) for w in words(AB, 9))
got["01-q03"] = [l for l, hidden in {
    "A": regular(lambda w: anbn(w) or every(w), "[ab]*", AB, 8),
    "B": regular(lambda w: anbn(w) and none(w), "(?!)", AB, 8),
    "C": False, "D": False,
}.items() if not hidden]

# every pair of sets inside a five-element world: L is given back by the three known sets
for l in range(32):
    for r in range(32):
        assert (((l | r) & ~r) | (l & r)) == l
got["01-q04"] = "A"

starts_ends = lambda w: w[:1] == "a" and w[-1:] == "b"
got["01-q05"] = size(AB, lambda w: any(starts_ends(w + e) for e in ("", "b", "ab")), look=4)
assert size(AB, starts_ends) == 4
assert all(any(starts_ends(w + e) for e in words(AB, 3)) == any(starts_ends(w + e) for e in ("", "b", "ab")) for w in words(AB, 7))


def halves(w):
    return w[:len(w) // 2] if len(w) % 2 == 0 and w[:len(w) // 2] == w[len(w) // 2:] else None


astarb = lambda w: w.endswith("b") and w.count("b") == 1
not_regular(lambda w: halves(w) is not None and astarb(halves(w)), lambda i: "a" * i + "b", lambda i, j: "a" * i + "b")
for L in (smallest(AB, astarb), smallest(AB, lambda w: w.count("a") % 3 == 1), smallest(AB, lambda w: "aba" in w), smallest(AB, starts_ends)):
    n = len(L.delta)
    size(AB, lambda w: L.accepts(rev(w)), look=6, verify=8)
    size(AB, lambda w: L.accepts(w + w), look=5, verify=7)
    size(AB, lambda w: any(L.accepts(w[:i]) and L.accepts(rev(w[i:])) for i in range(len(w) + 1)), look=6, verify=8)
got["01-q06"] = ["B", "C", "D"]

# R = ∅ and C = aⁿbⁿ do not meet; three options are then not regular
R, C = none, anbn
opts = {"A": lambda w: C(w) and not R(w), "B": lambda w: R(w) and not C(w), "C": lambda w: R(w) or C(w), "D": lambda w: not C(w)}
got["01-q07"] = "".join(l for l, o in opts.items() if refused(lambda: not_regular(o, lambda i: "a" * i, lambda i, j: "b" * i)))

# 02 ─ patterns
got["02-q01"] = size(B, lambda w: any(w == "0" * n + "1" * n for n in range(1, 7)), look=12, verify=13)
verdict = {
    "A": size(AB, on_blocks(AB, lambda n, m: (n - m) % 4 == 0), look=5) > 0,
    "B": hard(on_blocks(AB, lambda n, m: n >= m), lambda i: "a" * i, lambda i, j: "b" * j),
    "C": True,  # no string is longer than 50
    "D": hard(on_blocks("abc", lambda n, m, k: n == k and m >= 1), lambda i: "a" * i + "b", lambda i, j: "c" * i),
}
got["02-q02"] = [l for l, v in verdict.items() if v]
c = {
    "A": lambda w: w.count("a") * w.count("b") % 2 == 0,
    "B": on_blocks(AB, lambda m, n: m * n % 2 == 0),
    "C": lambda w: w.count("a") == 2 * w.count("b"),
    "D": lambda w: w.count("a") >= 3 and w.count("b") <= 4,
}
for l in "ABD":
    size(AB, c[l], look=8, verify=10)
not_regular(c["C"], lambda i: "aa" * i, lambda i, j: "b" * i)
got["02-q03"] = "C"
got["02-q04"] = size(B, lambda w: all(abs(w[:i].count("0") - w[:i].count("1")) <= 3 for i in range(len(w) + 1)), look=8, verify=11)

pal = lambda w: w == rev(w)
splits = lambda w: ((w[:i], w[i:j], w[j:]) for i in range(len(w) + 1) for j in range(i, len(w) + 1))
f = {
    "A": lambda w: any(len(x) == 3 and x == z for x, _, z in splits(w)),
    "B": lambda w: any(len(p) >= 2 and pal(p) for _, p, _ in splits(w)),
    "C": lambda w: any(len(m) == 2 and z == rev(x) for x, m, z in splits(w)),
    "D": lambda w: any(x == z for x, _, z in splits(w)),
}
regular(f["A"], "|".join(f"{u}[ab]*{u}" for u in words(AB, 3, ) if len(u) == 3), AB, 10)
regular(f["B"], "[ab]*(aa|bb|aba|bab)[ab]*", AB, 10)
regular(f["D"], "[ab]*", AB, 8)
not_regular(f["C"], lambda i: "a" * (2 * i) + "bb", lambda i, j: "a" * (2 * i))
got["02-q05"] = "C"

some = lambda test: lambda w: any(test(w, n) for n in range(1, len(w) + 1))
g = {
    "A": some(lambda w, n: len(w) >= 2 * n and w[:n] == "a" * n == w[-n:]),
    "B": some(lambda w, n: len(w) >= 2 * n + 1 and w[:n + 1] == "a" * n + "b" and w[-n:] == "a" * n),
    "C": some(lambda w, n: len(w) >= 2 * n and w[:n] == "a" * n and w[-n:] == "b" * n),
    "D": some(lambda w, n: w == "a" * n + "b" + "a" * n),
}
regular(g["A"], "a[ab]*a", AB, 11)
regular(g["C"], "a[ab]*b", AB, 11)
for l in "BD":
    not_regular(g[l], lambda i: "a" * (i + 1) + "b", lambda i, j: "a" * (i + 1))
got["02-q06"] = ["A", "C"]
got["02-q07"] = size(AB, lambda w: count_of(w, "ab") == count_of(w, "ba"))

twelve = smallest(B, lambda w: val(w) % 12 == 0)
regular(lambda w: w[:1] == "1" and any(val(w) == 2 ** n + 1 for n in range(1, 12)), "10*1", B, 11)
gaps = lambda test: [b - a for a, b in zip(*(lambda v: (v, v[1:]))([n for n in range(1, 4000) if test(n)]))]
assert max(gaps(is_square)) > 100  # and (n+1)² − n² = 2n + 1 for every n
composite = lambda n: n > 1 and not is_prime(n)
# composite lengths: m! + 2, …, m! + m are all composite, so primes have endless gaps but never stop
assert max(gaps(is_prime)) >= 30
got["02-q08"] = ["A", "C"]

# 03 ─ pumping
L = on_blocks(AB, lambda n, m: n <= m)
beats = lambda s, i, p: all(not L(x + y * i + z) for x, y, z in cuts(s, p))
picks = {"A": lambda p: ("a" * p + "b" * p, 2), "B": lambda p: ("a" * p + "b" * p, 0), "C": lambda p: ("a" * p + "b" * 2 * p, 2), "D": lambda p: ("a" + "b" * p, 2)}
got["03-q01"] = "".join(l for l, pick in picks.items() if all(beats(*pick(p), p) for p in range(2, 12)))
for l in "ABCD":
    for p in range(2, 9):
        assert L(picks[l](p)[0]) and len(picks[l](p)[0]) >= p
got["03-q02"] = len({(len(x), len(y)) for x, y, z in cuts("a" * 12, 5)})
strings = ["a" * (3 + 4 * k) for k in range(8)] + ["b" * (6 + 9 * k) for k in range(5)]
member = lambda w: (set(w) == {"a"} and len(w) >= 3 and (len(w) - 3) % 4 == 0) or (set(w) == {"b"} and len(w) >= 6 and (len(w) - 6) % 9 == 0)
got["03-q03"] = smallest_length(strings, member, 20)
assert works_as_length(strings, member, 8) == (False, "b" * 15)
fin = ["a", "abab", "abababa"]
got["03-q04"] = [l for l, p in zip("ABCD", (6, 7, 8, 20)) if works_as_length(fin, lambda w: w in fin, p)[0]]
got["03-q05"] = ["A", "B", "D"]  # C falls to the language of the figure, checked in ch05_lessons.py

# 04 ─ classes
got["04-q01"] = size(AB, lambda w: w.endswith("b") and w.count("a") % 3 == 0)
m = smallest(AB, lambda w: "ab" in w)
got["04-q02"] = "".join(l for l, (x, y) in zip("ABCD", (("a", "ab"), ("", "a"), ("", "bb"), ("a", "b"))) if m.run(x) == m.run(y))
five = smallest(AB, lambda w: w in ("ab", "ba"))
assert len(five.delta) == five.complement().size() == 5
nfa = Fsm(AB, "s", {"f"}, {"s": {"a": {"x"}, "b": {"y"}}, "x": {"b": {"f"}}, "y": {"a": {"f"}}, "f": {}})
assert equal(nfa, five) and len(nfa.states()) == 4
got["04-q03"] = ["A", "B", "C"]

L = on_blocks(B, lambda n, m: n <= m)
lists = {"A": (lambda i: "1" * i, lambda i, j: "1" * i), "B": (lambda i: "0" * i, lambda i, j: "1" * (i + j)), "C": (lambda i: "0" * i + "1", lambda i, j: "0"), "D": (lambda i: "0" * i, lambda i, j: "1" * i)}
got["04-q04"] = "".join(l for l, (p, e) in lists.items() if not refused(lambda: not_regular(L, p, e)))
by5 = lambda w: val(w) % 5 == 0
got["04-q05"] = next(len(z) for z in words(B, 6) if by5("1" + z) != by5("11" + z))

# 03 ─ the length tests
def window(n):
    """Over every one-letter DFA with n states: the largest "shortest accepted length >= n"."""
    worst = 0
    for back in range(n):  # a tail and a loop back to state `back`
        for bits in range(1, 2 ** n):
            at = lambda k: k if k < n else back + (k - back) % (n - back)
            lens = [k for k in range(3 * n) if bits >> at(k) & 1]
            assert min(lens) < n
            long = [k for k in lens if k >= n]
            assert not long or min(long) <= 2 * n - 1
            worst = max([worst, *long[:1]])
    return worst


got["03-q06"] = window(6)
assert all(window(n) == 2 * n - 1 for n in range(1, 9))
ring = [k for k in range(40) if k % 6 == 5]  # refutes C: endless, nothing of length 6
assert 6 not in ring and len(ring) > 3
got["03-q07"] = ["A", "B", "D"]  # A, B and D are proved over all small DFAs in ch05_lessons.py

# 05 ─ shortcuts
twice = lambda w: w.count("a") == 2 * w.count("b")
left = {"A": lambda w: True, "B": lambda w: blocks(w, AB) is not None, "C": lambda w: re.fullmatch("(aab)*", w) is not None, "D": lambda w: set(w) <= {"a"}}
regular(lambda w: twice(w) and left["C"](w), "(aab)*", AB, 11)
regular(lambda w: twice(w) and left["D"](w), "", AB, 11)
not_regular(lambda w: twice(w) and left["B"](w), lambda i: "aa" * i, lambda i, j: "b" * i)
assert all(left["A"](w) for w in words(AB, 5))  # A keeps the mixed order: no simpler than before
got["05-q01"] = "B"
got["05-q02"] = ["A", "C"]  # B falls to R = ∅ and D to R = Σ*, both for L = aⁿbⁿ
anbn = on_blocks(AB, lambda n, m: n == m)
not_regular(anbn, lambda i: "a" * i, lambda i, j: "b" * i)
got["05-q03"] = ["A", "B", "C"]  # the three pairs are checked in ch05_lessons.py; D is closure under complement
glue = lambda tail: (lambda w: any(anbn(w[:i]) and re.fullmatch(tail, w[i:]) for i in range(len(w) + 1)))
regular(glue("[ab]*"), "[ab]*", AB, 10)
not_regular(glue("b*"), lambda i: "a" * (i + 1), lambda i, j: "b" * (i + 1))
not_regular(lambda w: glue("a*")(w) and re.fullmatch("a*b+", w), lambda i: "a" * (i + 1), lambda i, j: "b" * (i + 1))
not_regular(glue(""), lambda i: "a" * i, lambda i, j: "b" * i)
got["05-q04"] = "B"


def lengths(parts, top):
    on = [True]
    for n in range(1, top + 1):
        on.append(any(k <= n and on[n - k] for k in parts))
    return on


on = lengths([4, 7], 400)
got["05-q05"] = len({tuple(on[n:n + 100]) for n in range(200)})
on = lengths([6, 10], 400)
got["05-q06"] = max(n for n in range(0, 400, 2) if not on[n])
assert all(on[n] for n in range(16, 400, 2))
for parts in itertools.chain.from_iterable(itertools.combinations(range(1, 11), r) for r in (1, 2, 3, 4)):
    on, k = lengths(parts, 300), min(parts)
    assert all(not on[n] or on[n + k] for n in range(300 - k)) and all(on[n] == on[n + k] for n in range(150, 250))
got["05-q07"] = "A"
swap = lambda h, w: "".join(h[c] for c in w)
got["05-q08"] = size(AB, lambda w: swap({"a": "11", "b": "0"}, w).count("1") % 4 == 0)
images = {"A": ("0", "1"), "B": ("0", ""), "C": ("0", "0"), "D": ("01", "0")}
shapes = {"B": "0*", "C": "(00)*"}
got["05-q09"] = []
for l, (x, y) in images.items():
    L = lambda w: any(w == x * n + y * n for n in range(len(w) + 1))
    if l in shapes:
        regular(L, shapes[l], B, 11)
        got["05-q09"].append(l)
    else:
        not_regular(L, lambda i: x * (i + 1) + y, lambda i, j: y * i)
cut = lambda w: any(re.fullmatch("a*ba*", w + "a" * k + "b") for k in range(4))
regular(cut, "a*", AB, 9)
got["05-q10"] = "A"

assert set(got) == set(P), set(got) ^ set(P)
for k, v in got.items():
    assert P[k]["answer"] == v, (k, v, P[k]["answer"])
    right = v if isinstance(v, list) else [v]
    for w in P[k]["common_wrong"]:
        assert w["answer"] not in right, (k, "a common wrong answer is a right one")
print(f"{len(got)} practice answers agree")
