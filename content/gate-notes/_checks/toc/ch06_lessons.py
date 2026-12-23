"""Chapter 6: the rules, worked examples and grammars of the four lessons, worked out again."""
import glob
import json
import os
import re
import sys
from math import comb

sys.path.insert(0, os.path.dirname(__file__))
from _lib06 import Grammar, ambiguous_within, equivalent, grammar, height, is_cnf, is_infinite, language, leftmost, remove_epsilon, remove_unit, same_as, steps_of, trees, value, words
from toclib import smallest

HERE = os.path.dirname(__file__)
AB = "ab"


def shape(letters, rule):
    """A language aⁱbʲ… given by a condition on its exponents."""
    def test(w):
        m = re.fullmatch("".join(f"({c}*)" for c in letters), w)
        return m is not None and bool(rule(*map(len, m.groups())))
    return test


def is_(text, rule, letters=AB, n=8):
    g = grammar(text)
    bad = same_as(g, rule, letters, n)
    assert bad is None, (text, bad)
    return g


count = lambda text, w: len(trees(grammar(text), w))
one_tree = lambda g, n=8: all(len(trees(g, w)) == 1 for w in language(g, n))

# ── Lesson 1 ────────────────────────────────────────────────────────────────
nest = is_("S → aSb | ε", shape(AB, lambda i, j: i == j))
is_("X → aX | a", lambda w: w and set(w) == {"a"})
is_("X → aXb | ab", shape(AB, lambda i, j: i == j >= 1))
is_("S → XY; X → aXb | ab; Y → cY | c", shape("abc", lambda i, j, k: i == j >= 1 and k >= 1), "abc", 7)
is_("S → aSB | aB; B → bB | b", shape(AB, lambda i, j: j >= i >= 1))
is_("S → aSc | T; T → bTc | ε", shape("abc", lambda i, j, k: i + j == k), "abc", 7)
is_("S → aSb | aSbb | ε", shape(AB, lambda i, j: i <= j <= 2 * i), n=10)
for text in ("S → aSAb | ε; A → bA | ε",):
    is_(text, shape(AB, lambda i, j: j >= i >= 1 or i == j == 0))
is_("S → 0S0 | 00", lambda w: w and len(w) % 2 == 0, "0", 12)
is_("S → 0S1 | 01", shape("01", lambda i, j: i == j >= 1), "01")
is_("S → aSa | aSb | bSa | bSb | a | b", lambda w: len(w) % 2 == 1)
assert len(smallest(AB, lambda w: len(w) % 2 == 1).delta) == 2
assert [w for w in ("abba", "baab", "aabb") if w in language(grammar("S → aSa | bSb | aa"), 4)] == ["baab"]
is_("S → aSbS | bSaS | ε", lambda w: w.count("a") == w.count("b"))
assert all(w[:k].count("b") <= w[:k].count("a") for w in language(grammar("S → aS | aSb | ε"), 9) for k in range(len(w) + 1))
assert all(w.count("a") == w.count("b") + 1 for w in language(grammar("S → SbS | a"), 13))
is_("S → aSb | A | B; A → aA | a; B → bB | b", shape(AB, lambda i, j: i != j))
is_("S → aSbb | B; B → bB | ε", shape(AB, lambda i, j: j >= 2 * i), n=9)
is_("S → aSb | B; B → bB | b", shape(AB, lambda i, j: j > i))
g = grammar("S → aSb | aA; A → aA | ε")
for l in range(1, 7):
    for m in range(l):
        assert {steps_of(t) for t in trees(g, "a" * l + "b" * m)} == {l + 1}
# A CFG over one letter: the lengths repeat, for a few grammars that nest and branch.
for text in ("S → aSa | aa", "S → aSSa | a", "S → SaS | aaa", "S → aaSa | SS | aa"):
    have = {len(w) for w in language(grammar(text), 40)}
    assert any(all((k in have) == (k + p in have) for k in range(12, 41 - p)) for p in range(1, 7)), text

is_("S → aSc | X; X → aXb | ε", shape("abc", lambda i, j, k: i == j + k), "abc", 8)
assert "aaabcc" in language(grammar("S → aSc | X; X → aXb | ε"), 6)

# ── Lesson 2 ────────────────────────────────────────────────────────────────
catalan = [comb(2 * n, n) // (n + 1) for n in range(6)]
assert catalan[1:] == [1, 2, 5, 14, 42]
plus = grammar("E → E+E | i")
assert [len(trees(plus, "i" + "+i" * n)) for n in range(6)] == catalan
assert count("S → SS | a", "aaaa") == 5 == 1 * 2 + 1 * 1 + 2 * 1
two = grammar("S → AB; A → aA | a; B → bB | b")
t, = trees(two, "aabb")
assert leftmost(two, t) != leftmost(two, t, right=True)
first = lambda text, letters, n=8: next((w for w in words(letters, n) if count(text, w) > 1), None)
assert first("S → iS | iSeS | x", "iex", 5) == "iixex"
assert first("S → aS | Sb | c", "abc", 4) == "acb"
assert first("S → aS | Sa | a", "a") == "aa"
assert equivalent(grammar("S → aS | Sa | a"), grammar("S → aS | a")) is None and one_tree(grammar("S → aS | a"))
balanced = lambda w: all(w[:k].count("a") >= w[:k].count("b") for k in range(len(w))) and w.count("a") == w.count("b")
is_("S → SS | aSb | ab", lambda w: w and balanced(w))
assert one_tree(is_("S → aSbS | ε", balanced))
g = is_("S → X | Y; X → aXb | ab; Y → aaYb | aab", shape(AB, lambda i, j: j >= 1 and i in (j, 2 * j)), n=9)
assert one_tree(g, 9)
# i = j or j = k: both parts overlap exactly in aⁿbⁿcⁿ
part = lambda i, j, k: (i == j) + (j == k)
assert {(i, j, k) for i in range(5) for j in range(5) for k in range(5) if part(i, j, k) == 2} == {(n, n, n) for n in range(5)}

levels = grammar("E → T+E | T; T → T-F | F; F → d")
assert (value(levels, "7-2"), value(levels, "6-3-1"), value(levels, "7-2+6-3-1")) == (5, 2, 7)
assert equivalent(grammar("E → E+E | E*E | d"), grammar("E → E+T | T; T → T*F | F; F → d")) is None and one_tree(grammar("E → E+T | T; T → T*F | F; F → d"))

# ── Lesson 3 ────────────────────────────────────────────────────────────────
before = grammar("S → XbX; X → aX | ε")
after = grammar("S → XbX | bX | Xb | b; X → aX | a")
assert equivalent(before, after) is None and set(remove_epsilon(before).rules) == set(after.rules)
assert remove_unit(after).rules == after.rules
start = grammar("S → aSb | ε")
assert language(remove_epsilon(start), 8) == language(start, 8) - {""}
cnf = grammar("S → AX | b; X → SA; A → a")
assert is_cnf(cnf) and equivalent(cnf, grammar("S → aSa | b")) is None and len(cnf.rules) == 4
for n in range(1, 8):
    assert {steps_of(t) for t in trees(grammar("S → SS | a"), "a" * n)} == {2 * n - 1}
for n in range(1, 6):
    assert steps_of(trees(grammar("S → aSB | aB; B → b"), "a" * n + "b" * n)[0]) == 2 * n
assert 2 * 15 - 1 == 29

# height: a string of length n has CNF trees from the smallest h with 2^(h-1) ≥ n up to n
for n in range(1, 10):
    tall = {height(t) for t in trees(grammar("S → SS | a"), "a" * n, 5000)}
    assert max(tall) == n and min(tall) == next(h for h in range(1, 9) if 2 ** (h - 1) >= n)
assert next(h for h in range(1, 9) if 2 ** (h - 1) >= 20) == 6
g = grammar("S → aA | b; A → Sc | B; B → bB")
assert is_infinite(g) and {"b", "abc", "aabcc"} == language(g, 5)

# ── Lesson 4 ────────────────────────────────────────────────────────────────
g = grammar("S → AB | SC; A → a; B → b; C → AB | c")
makes = lambda w: {v for v in g.variables if w in language(Grammar(v, g.rules), len(w))}
assert makes("ab") == {"S", "C"} and makes("bc") == set() and makes("abc") == {"S"}
for n in range(1, 12):
    assert sum(n - k + 1 for k in range(1, n + 1)) == n * (n + 1) // 2
    assert sum((n - k + 1) * (k - 1) for k in range(1, n + 1)) == (n ** 3 - n) // 6

# ── Figures: every grammar a figure draws, and every answer a board hides ───
boards = {
    "try-more-b": shape(AB, lambda i, j: j > i),
    "try-one-tree": balanced,
    "try-cnf": lambda w: w != "" and w == "ab" * (len(w) // 2),
}
seen = 0
for path in glob.glob(os.path.join(HERE, "..", "..", "toc", "machines", "toc-06-*.json")):
    name = os.path.basename(path)[7:-5]
    fig = json.load(open(path, encoding="utf-8"))
    if name in boards:
        g = is_("; ".join(fig["rules"]), boards[name])
        seen += 1
        assert fig.get("also") != "one-tree" or one_tree(g)
        assert fig.get("also") != "cnf" or is_cnf(g)
assert seen == len(boards)
print("rules, examples and figures agree")
