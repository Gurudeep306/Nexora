"""Chapter 7: the rules, worked examples and written-out figures of all three lessons."""
import json
import os
import re
import sys
from itertools import product

sys.path.insert(0, os.path.dirname(__file__))
from _lib07 import PDA, cfg_to_pda, counts, generates, nfa_accepts, same, stack_symbols, to_empty, to_final, triples, unfold, useful, words
from _machines07 import ANBN, WCWR, WWR

HERE = os.path.dirname(__file__)


def spec(name):
    with open(os.path.join(HERE, "../../toc/machines", f"toc-07-{name}.json"), encoding="utf-8") as f:
        return json.load(f)


def pda(m):
    return PDA(m["moves"], m["start"], m["bottom"], m["accept"], m["by"])


def pick(name, i=0):
    return pda(spec(name)["picks"][i]["machine"])


def finished(name):
    """A build-it-yourself figure with every gap filled by its right choice."""
    s = spec(name)
    m = s["machine"]
    m["moves"] += [[*g["at"], g["options"][g["right"]]["to"], g["options"][g["right"]]["push"]] for g in s["slots"] if g["right"] is not None]
    return pda(m)


pairs = lambda w, ok: (c := counts(w, "ab")) is not None and ok(*c)
anbn = lambda w: pairs(w, lambda n, m: n == m >= 1)


def blocks(w):
    """a^n b^n blocks one after another, each n at least 1."""
    parts = re.findall("a+b+", w)
    return "".join(parts) == w and all(p.count("a") == p.count("b") for p in parts)


# ── Figures written out by hand (the families are tested in tests/pushdown.test.js) ──
same(pick("first"), anbn, "ab", 10)
same(pick("middle"), lambda w: len(w) % 2 == 0 and w == w[::-1], "ab", 9)
same(pick("height", 0), anbn, "ab", 10)
same(pick("height", 1), lambda w: pairs(w, lambda n, m: m == 2 * n and n), "ab", 10)
same(pick("height", 2), blocks, "ab", 11)
same(pick("accept", 0), anbn, "ab", 9)
same(pick("accept", 1), anbn, "ab", 9)
same(pick("one-state"), anbn, "ab", 9)
same(pick("no-guess"), lambda w: pairs(w, lambda n, m: m in (0, n)), "ab", 10)
assert pick("no-guess").deterministic() and pick("first").deterministic() and not pick("middle").deterministic()
same(pda(spec("signal")["left"]["machine"]), lambda w: w.count("c") == 1 and w == w[::-1] and w[len(w) // 2] == "c", "abc", 7)
same(pda(spec("signal")["right"]["machine"]), lambda w: len(w) % 2 == 0 and w == w[::-1], "ab", 9)
assert pda(spec("signal")["left"]["machine"]).deterministic() and not pda(spec("signal")["right"]["machine"]).deterministic()
same(finished("try-extra"), lambda w: pairs(w, lambda n, m: m == n + 1), "ab", 10)
assert finished("try-extra").deterministic()
same(finished("try-equal"), lambda w: w.count("a") == w.count("b"), "ab", 10)
assert finished("try-equal").deterministic()
same(finished("try-grammar"), lambda w: (c := counts(w, "acb")) is not None and c[1] == 1 and c[2] == 2 * c[0], "abc", 7)

# ── Lesson 1 ────────────────────────────────────────────────────────────────
# Running baab: exactly these stacks on the accepting branch; no odd string is accepted.
m = pick("middle")
path, _ = m.search("baab")
assert [(q, "baab"[i:], st) for _, (q, i, st) in path] == [("push", "aab", "bZ"), ("push", "ab", "abZ"), ("pop", "ab", "abZ"), ("pop", "b", "bZ"), ("pop", "", "Z"), ("end", "", "Z")]
assert not m.accepts("bab") and not any(m.accepts(w) for w in words("ab", 9) if len(w) % 2)
# A letter that leaves the stack alone.
flat = PDA([("p", "a", "Z", "p", "XZ"), ("p", "a", "X", "p", "XX"), ("p", "b", "X", "q", "X"), ("q", "b", "X", "q", "X"),
            ("q", "c", "X", "r", ""), ("r", "c", "X", "r", ""), ("r", "", "Z", "f", "Z")], "p", "Z", ("f",))
same(flat, lambda w: (c := counts(w, "abc")) is not None and min(c) >= 1 and c[0] == c[2], "abc", 8)
# The middle letter pays for both sides, with the stack used twice and no guess.
both = PDA([("p", "a", "Z", "p", "XZ"), ("p", "a", "X", "p", "XX"), ("p", "b", "X", "q", ""), ("q", "b", "X", "q", ""),
            ("q", "b", "Z", "r", "YZ"), ("r", "b", "Y", "r", "YY"), ("r", "c", "Y", "s", ""), ("s", "c", "Y", "s", ""),
            ("s", "", "Z", "f", "Z")], "p", "Z", ("f",))
same(both, lambda w: (c := counts(w, "abc")) is not None and c[0] >= 1 and c[2] >= 1 and c[1] == c[0] + c[2], "abc", 8)
assert both.deterministic()
# The rule for ranges, for many p and q.
for p, q in ((p, q) for q in range(1, 5) for p in range(q + 1)):
    r = PDA([("s", "0", "", "s", "X" * k) for k in range(p, q + 1)] + [("s", "", "", "t", ""), ("t", "1", "X", "t", ""), ("t", "", "Z", "f", "Z")], "s", "Z", ("f",))
    for n, k in product(range(4), range(14)):
        assert r.accepts("0" * n + "1" * k) == (p * n <= k <= q * n), (p, q, n, k)
# One machine, two languages; and both conversions keep the language, on many machines.
one = PDA([("p", "a", "Z", "p", "XZ"), ("p", "a", "X", "p", "XX"), ("p", "b", "X", "p", "")], "p", "Z", ("p",))
same(one, lambda w: all(w[:i].count("b") <= w[:i].count("a") for i in range(len(w) + 1)), "ab", 9)
assert not one.language(9, by="empty")
for m in (ANBN, WWR, one, flat):
    a = "".join(m.sigma)
    n = 5 if len(a) == 3 else 6
    assert m.language(n) == to_empty(m).language(n, a, "empty")
    e = to_empty(m)
    assert e.language(n, a, "empty") == to_final(e, "#").language(n, a, "final")
# Counting, for every length to 14.
for ok in (lambda n, m: m < n, lambda n, m: m <= n, lambda n, m: n <= m <= 2 * n):
    for size in range(15):
        assert len({"a" * (size - k) + "b" * k for k in range(size + 1) if ok(size - k, k)}) == sum(ok(size - k, k) for k in range(size + 1))
assert [k for k in range(10) if k <= 9 - k] == [0, 1, 2, 3, 4]
# A limited stack: 4 places keep n <= 3, 2 states and 7 circles; the states of the unfolded machine do the same.
CORE = PDA(ANBN.moves[:4], "q0", "Z", ("q1",))
for places in range(2, 6):
    seen, arrows = unfold(CORE, places)
    assert len(seen) == 2 * places - 1
    for w in words("ab", 2 * places + 1):
        assert nfa_accepts(("q0", "Z"), arrows, lambda c: c == ("q1", "Z"), w) == pairs(w, lambda n, m: n == m and 1 <= n <= places - 1), w

# ── Lesson 2 ────────────────────────────────────────────────────────────────
GRAMMARS = {
    "ab": {"S": ["aSb", "ab"]},
    "()": {"S": ["(S)S", ""]},
    "a+()": {"E": ["T+E", "T"], "T": ["a", "(E)"]},
    "abc": {"S": ["aSa", "bSb", "c"]},
}
for sigma, g in GRAMMARS.items():
    start = next(iter(g))
    m = cfg_to_pda(g, start)
    assert len(m.states) == 1 and len(m.moves) == sum(map(len, g.values())) + len(sigma)
    for w in words(sigma, 6 if len(sigma) < 4 else 5):
        assert m.accepts(w) == generates(g, start, w), (g, w)
path, _ = cfg_to_pda(GRAMMARS["abc"], "S").search("aca")
assert [st for _, (_, _, st) in path] == ["aSa", "Sa", "ca", "a", ""]
# Machine to grammar: the rules of the figure, and the same language.
m = pda(spec("bricks")["machine"])
g = triples(m)
rules = [(v, r) for v in g if v != "S" for r in g[v]]
pXq = {(v, r) for v, r in rules if v[:2] == ("p", "X")}
assert len(pXq) == 5
u = useful(g)
assert {(v, r) for v, rs in u.items() for r in rs if v[:2] == ("p", "X")} == {(("p", "X", "q"), ("b",)), (("p", "X", "q"), ("a", ("p", "X", "q"), ("q", "X", "q")))}
for w in words("ab", 8):
    assert generates(u, "S", w) == m.accepts(w) == anbn(w), w

# ── Lesson 3 ────────────────────────────────────────────────────────────────
assert not WWR.deterministic() and WCWR.deterministic()
# a^n b^n and a^n c^2n in one machine: the first letter after the a's is the signal.
two = PDA([("p", "a", "Z", "p", "XZ"), ("p", "a", "X", "p", "XX"), ("p", "b", "X", "b", ""), ("b", "b", "X", "b", ""), ("b", "", "Z", "f", "Z"),
           ("p", "c", "X", "odd", "X"), ("odd", "c", "X", "even", ""), ("even", "c", "X", "odd", "X"), ("even", "", "Z", "f", "Z")], "p", "Z", ("f",))
assert two.deterministic()
same(two, lambda w: (c := counts(w, "abc")) is not None and c[0] >= 1 and (c[1:] == [c[0], 0] or c[1:] == [0, 2 * c[0]]), "abc", 9)
print("chapter 7 lessons: every figure, rule and worked example agrees")
