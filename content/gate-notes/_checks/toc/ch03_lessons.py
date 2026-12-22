"""Chapter 3: the figures on disk, the rules and the worked examples of all six lessons."""
from functools import reduce
from itertools import combinations
import os
import random
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import _figs03
from toclib import EPS, Fsm, agree, dfa, equal, product_of, smallest, witness, words

B, AB = "01", "ab"
size = lambda alphabet, rule, **k: len(smallest(alphabet, rule, **k).delta)
random.seed(3)

# ── The figure files are the ones _figs03.py writes, and each machine is what its name says ──
for name, spec in _figs03.F.items():
    with open(os.path.join(_figs03.OUT, f"{name}.json"), encoding="utf-8") as f:
        assert f.read() == _figs03.text(spec), f"{name}: run _figs03.py again"


def fsm(m):
    return Fsm(m["alphabet"], m["start"], m["accept"], {q: {("" if c == "ε" else c): set(t if isinstance(t, list) else [t]) for c, t in r.items()} for q, r in m["delta"].items()})


def drawn(name, i=0):
    return fsm(_figs03.F[f"toc-03-{name}"]["machines"][i]["machine"])


full = lambda p: lambda w: re.fullmatch(p, w) is not None
agree(drawn("runs"), lambda w: w.endswith("01"))
agree(drawn("same-language", 0), lambda w: w[-2:-1] == "a")
agree(drawn("same-language", 1), lambda w: w[-2:-1] == "a")
agree(drawn("swap", 1), lambda w: w.endswith("01"))
assert drawn("swap", 1).is_dfa()
agree(drawn("try-nfa"), lambda w: "aa" in w or w.endswith("b"))
agree(drawn("free-moves"), full("a*b*a*"))
agree(drawn("list", 0), lambda w: len(w) % 2 == 1)
agree(drawn("list", 1), full("a*b+"))
agree(drawn("list", 1).complement(), lambda w: w == "" or w[-1] == "a" or "ba" in w)
agree(drawn("join", 0), full("b*a"))
agree(drawn("join", 1), full("ab*"))
agree(drawn("try-eps"), full("a*(ab)*"))
agree(drawn("sets-repeat"), lambda w: w.endswith("01"))
assert set(drawn("sets-repeat").determinised().delta) == {frozenset("p"), frozenset("pq"), frozenset("pr")}
agree(drawn("subset", 0), lambda w: w.endswith("aba"))
for name in ("together", "product"):
    agree(drawn(name, 0), lambda w: w.count("a") % 2 == 0)
agree(drawn("together", 1), lambda w: w.endswith("b"))
agree(drawn("product", 1), lambda w: "ab" in w)
agree(drawn("complement"), full("a+b"))
agree(drawn("inside", 0), lambda w: w.endswith("ab"))
agree(drawn("inside", 1), lambda w: "ab" in w)
agree(drawn("change", 0), lambda w: len(w) % 2 == 0)
agree(drawn("change", 1), lambda w: w == "ab")
agree(drawn("change", 2), lambda w: "a" in w)
for m, spec in enumerate(_figs03.F["toc-03-sizes"]["machines"], 1):
    n = fsm(spec["machine"])
    assert len(n.states()) == 3 and n.size() == m
agree(fsm(_figs03.F["toc-03-try-product"]["machine"]), lambda w: w.count("a") % 2 == 0 and w[-1:] == "b")
same = drawn("same-future")
assert equal(same, fsm(_figs03.F["toc-03-try-minimise"]["machine"])) and same.size() == 3


def writes(w, word, s=None):
    s, out = s or w["start"], ""
    for c in word:
        s, out = w["next"][s][c], out + w["out"][s][c]
    return out


for w in words(B, 8):  # 1 exactly when this bit differs from the one before it
    assert writes(_figs03.F["toc-03-try-writer"]["writer"], w) == "".join("1" if i and w[i - 1] != c else "0" for i, c in enumerate(w))


def apart(m, p, q):
    return witness(Fsm(m.alphabet, p, m.accept, m.delta), Fsm(m.alphabet, q, m.accept, m.delta))


assert apart(same, "B", "D") is None and apart(same, "C", "E") is None


def any_nfa(n, alphabet=AB, eps=0.0):
    row = lambda: {**{c: [t for t in range(n) if random.random() < 0.4] for c in alphabet}, EPS: [t for t in range(n) if random.random() < eps]}
    return Fsm(alphabet, 0, {q for q in range(n) if random.random() < 0.5}, {q: row() for q in range(n)})


def swapped(m):
    return Fsm(m.alphabet, m.start, m.states() - m.accept, m.delta)


def fooled(pairs, rule):
    """No two pairs may share a state, so every NFA for the language has at least this many states."""
    assert all(rule(x + y) for x, y in pairs) and all(not (rule(x + v) and rule(u + y)) for (x, y), (u, v) in combinations(pairs, 2))
    return len(pairs)


# ── Lesson 1: NFA ──
m = drawn("live-sets")
assert [set(m.run("aabb"[:i])) for i in range(5)] == [{"p"}, {"q"}, {"r"}, {"s"}, set()]
for w in words(B, 4, 1):  # a pattern of length n, at the end or anywhere: n + 1 states, and no fewer
    cuts = [(w[:i], w[i:]) for i in range(len(w) + 1)]
    assert fooled(cuts, lambda s: s.endswith(w)) == fooled(cuts, lambda s: w in s) == len(w) + 1
for k in range(1, 6):
    w = "1" + "0" * (k - 1)
    assert fooled([(w[:i], w[i:]) for i in range(k + 1)], lambda s: s[-k:-k + 1 or None] == "1" and len(s) >= k) == k + 1
m = Fsm(B, "w", {"010", "11"}, {"w": {"0": ["w", "0"], "1": ["w", "1"]}, "0": {"1": ["01"]}, "01": {"0": ["010"]}, "010": {"0": ["010"], "1": ["010"]}, "1": {"1": ["11"]}})
agree(m, lambda w: "010" in w or w.endswith("11"))
assert len(m.states()) == 6
agree(Fsm(AB, "s", {"t"}, {"s": {"a": ["s", "t"], "b": ["s"]}, "t": {"b": ["t"]}}), lambda w: "a" in w)
m = Fsm(AB, "p", {"r"}, {"p": {"a": ["q"]}, "q": {"b": ["r"]}})
agree(m, lambda w: w == "ab")
agree(swapped(m), lambda w: w in ("", "a"))
assert not Fsm(AB, "p", "pqr", m.delta).accepts("b")
for w in words(B, 5, 1):  # every substring of w: |w| + 1
    subs = {w[i:j] for i in range(len(w) + 1) for j in range(i, len(w) + 1)}
    assert fooled([(w[:i], w[i:]) for i in range(len(w) + 1)], lambda s: s in subs) == len(w) + 1
assert fooled([("a" * i, "a" * (3 - i)) for i in range(4)], lambda s: len(s) <= 3) == 4 and size(AB, lambda s: len(s) <= 3) == 5

# ── Lesson 2: ε ──
m = Fsm(AB, "p", {"s"}, {"p": {EPS: ["q"], "a": ["r"]}, "q": {EPS: ["s"], "b": ["q"]}, "r": {EPS: ["p"]}, "s": {"a": ["s"]}})
assert [set(m.run("ab"[:i])) for i in range(3)] == [set("pqs"), set("pqrs"), set("qs")]
m = Fsm(AB, "p", {"q"}, {"p": {EPS: ["q"]}, "q": {"a": ["r"]}, "r": {"b": ["p"]}})
agree(m, full("(ab)*"))
agree(m.complement(), lambda w: w[:1] == "b" or w[-1:] == "a" or "aa" in w or "bb" in w)
m = Fsm(AB, "p", {"q"}, {"p": {"a": ["p"], EPS: ["q"]}, "q": {"b": ["q"]}})
agree(m, full("a*b*"))
short = list(words(AB, 5))
for _ in range(60):  # the table of joins, on random machines
    x, y = any_nfa(random.randint(1, 3)), any_nfa(random.randint(1, 3), eps=0.2)
    X, Y = {w for w in short if x.accepts(w)}, {w for w in short if y.accepts(w)}
    left = {("x", q): {c: [("x", t) for t in ts] for c, ts in r.items()} for q, r in x.delta.items()}
    right = {("y", q): {c: [("y", t) for t in ts] for c, ts in r.items()} for q, r in y.delta.items()}
    ends = {("x", q) for q in x.accept}
    link = lambda d, qs, to: {q: {**r, EPS: [*r.get(EPS, []), *([to] if q in qs else [])]} for q, r in d.items()}
    union = Fsm(AB, "S", ends | {("y", q) for q in y.accept}, {"S": {EPS: [("x", 0), ("y", 0)]}, **left, **right})
    concat = Fsm(AB, ("x", 0), {("y", q) for q in y.accept}, {**link(left, ends, ("y", 0)), **right})
    star = Fsm(AB, "S", ends | {"S"}, {"S": {EPS: [("x", 0)]}, **link(left, ends, ("x", 0))})
    many = {""}
    for _ in range(5):
        many |= {u + v for u in many for v in X if len(u + v) <= 5}
    for w in short:
        assert union.accepts(w) == (w in X or w in Y)
        assert concat.accepts(w) == any(w[:i] in X and w[i:] in Y for i in range(len(w) + 1))
        assert star.accepts(w) == (w in many)

# ── Lesson 3: subsets ──
m = Fsm(AB, "p", {"p"}, {"p": {"a": ["p", "q"]}, "q": {"b": ["p"]}})
d = m.determinised()
assert set(d.delta) == {frozenset("p"), frozenset("pq"), frozenset()} and d.accept == {frozenset("p"), frozenset("pq")}
agree(m, lambda w: all(c != "b" or (i and w[i - 1] == "a") for i, c in enumerate(w)))
for k in range(1, 5):
    assert size(AB, lambda w: len(w) >= k and w[-k] == "a", look=k) == 2 ** k
for k in range(1, 4):
    assert size("abc", lambda w: len(w) >= k and w[-k] == "c", look=k, verify=7) == 2 ** k
seen = set()
for _ in range(4000):
    n = random.randint(1, 4)
    k = any_nfa(n, eps=0.1).size()
    assert 1 <= k <= 2 ** n
    seen.add((n, k))
assert (2, 1) in seen
# n = 5: sizes 1, 5 and 25 all happen.
five, tries = set(), 0
while not {1, 5, 25} <= five:
    five.add(any_nfa(5, "abc").size())
    tries += 1
    assert tries < 20000

# ── Lesson 4: product and complement ──
X, Y = smallest(AB, lambda w: w[-1:] == "a"), smallest(AB, lambda w: w[-1:] == "b")
either = product_of(X, Y, lambda x, y: x or y)
assert len(either.delta) == 3 and either.size() == 2
agree(either, lambda w: w != "")
starts = smallest(B, lambda w: w.startswith("01"))
assert len(starts.delta) == starts.complement().size() == 4 and starts.complement().accepts("")
four, two = smallest(AB, lambda w: len(w) % 4 == 0), smallest(AB, lambda w: len(w) % 2 == 0)
assert len(product_of(four, two, lambda x, y: x).delta) == 4
assert witness(four, two, lambda x, y: x and not y) is None and witness(two, four, lambda x, y: x and not y) == "aa"
for _ in range(150):
    x, y = any_nfa(3).minimal(), any_nfa(3).minimal()
    assert x.complement().size() == x.size()
    assert len(product_of(x, y, lambda p, q: p).delta) <= len(x.delta) * len(y.delta)
    bad = product_of(x, y.complement(), lambda p, q: p and q)  # L1 ∩ complement of L2
    assert (len(bad.accept) == 0) == all(y.accepts(w) for w in words(AB, 7) if x.accepts(w))

# ── Lesson 5: minimisation ──
m = dfa(AB, "P", {"S"}, {"P": "Q R", "Q": "Q S", "R": "Q R", "S": "Q R"})
agree(m, lambda w: w.endswith("ab"))
assert m.size() == 3 and apart(m, "P", "R") is None
six = Fsm("a", 0, {0, 3}, {i: {"a": [(i + 1) % 6]} for i in range(6)})
assert apart(six, 1, 4) is None and apart(six, 1, 2) == "a"
assert size("a", lambda w: len(w) % 2 == 0) == 2 and size("a", lambda w: w != "" and len(w) % 2 == 0) == 3
for rule in (lambda w: w == "", lambda w: w != ""):  # the note on GATE 2000
    assert size("a", rule) == 2
rows = {"A": ("B0", "C0"), "B": ("A0", "C0"), "C": ("D0", "C1"), "D": ("B0", "D0")}
out = {q: {w: "" for w in [""]} for q in rows}
for q in rows:
    for w in words(B, 6):
        s, o = q, ""
        for c in w:
            s, o = rows[s][int(c)][0], o + rows[s][int(c)][1]
        out[q][w] = o
assert [p + q for p, q in combinations(rows, 2) if out[p] == out[q]] == ["AB"]

# ── Lesson 6: machines with output ──
for n in range(1, 8):  # add 1, bits from the right, state = carry
    for x in range(2 ** n - 1):
        carry, y = 1, 0
        for i in range(n):
            b = x >> i & 1
            y, carry = y | (b ^ carry) << i, b & carry
        assert y == x + 1 and carry == 0
go = {"A": "AB", "B": "CB", "C": "AB"}
after = lambda w: {reduce(lambda s, c: go[s][int(c)], w, q) for q in go}
assert next(w for w in words(B, 5) if after(w) == {"C"}) == "10"
mealy = {"A": ("A0", "B1"), "B": ("A1", "B1")}
assert {t for r in mealy.values() for t in r} == {"A0", "A1", "B1"}

# ── The five categories of the second pass ──
m = Fsm(AB, "p", {"q"}, {"p": {"b": ["p"], EPS: ["q"]}, "q": {"a": ["p"]}})  # remove the ε-arrow
to = {(s, c): set(m.step(m.closure({s}), c)) for s in "pq" for c in AB}
assert to == {("p", "a"): {"p", "q"}, ("p", "b"): {"p", "q"}, ("q", "a"): {"p", "q"}, ("q", "b"): set()} and "q" in m.closure({"p"})
starts_ba, turned = (lambda w: w.startswith("ba")), (lambda w: w.endswith("ab"))
assert all(starts_ba(w) == turned(w[::-1]) for w in words(AB, 6)) and (size(AB, starts_ba), size(AB, turned)) == (4, 3)
two_, four_ = (Fsm("a", 0, acc, {i: {"a": [(i + 1) % n]} for i in range(n)}) for n, acc in ((2, {0}), (4, {0, 2})))
assert equal(two_, four_) and len(product_of(two_, four_, lambda x, y: x).delta) == 4
line = Fsm("a", "A", {"C"}, {"A": {"a": ["B"]}, "B": {"a": ["C"]}, "C": {"a": ["C"]}})
assert [apart(line, *p) for p in ("AC", "BC", "AB")] == ["", "", "a"] and line.size() == 3
for w in words(B, 8, 1):  # E and O: the running parity
    s, o = "E", ""
    for c in w:
        s, o = {"E0": ("E", "0"), "E1": ("O", "1"), "O0": ("O", "1"), "O1": ("E", "0")}[s + c]
    assert o == str(w.count("1") % 2)
for name, i, rule in (("remove-eps", 1, full("a*b*")), ("reverse", 0, lambda w: w[2:3] == "a"), ("reverse", 1, lambda w: w.startswith("ab")), ("reverse", 2, lambda w: w == "b" or (w != "" and set(w) == {"a"}))):
    agree(drawn(name, i), rule)
pairs = drawn("pair-table")
assert pairs.size() == 4 and apart(pairs, "A", "B") is None
assert [len(apart(pairs, *p)) for p in ("AC", "AD", "AE", "BC", "BD", "BE", "CD", "CE", "DE")] == [1, 2, 0, 1, 2, 0, 1, 0, 0]
assert equal(drawn("equal", 0), drawn("equal", 1)) and not equal(drawn("equal", 0), drawn("equal", 2))
job = [w["writer"] for w in _figs03.F["toc-03-writes"]["writers"]]
for w in words(B, 8, 1):
    x = int(w[::-1], 2)
    assert int(writes(job[0], w)[::-1], 2) == (x - 1) % 2 ** len(w)
    assert writes(job[1], w)[-1] == str(int(w.endswith("101")))
print("rules, examples and figures agree")
